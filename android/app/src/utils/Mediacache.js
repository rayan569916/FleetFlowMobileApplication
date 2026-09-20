import RNFS from 'react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_DIR = `${RNFS.CachesDirectoryPath}/promo_media`;
const META_KEY_PREFIX = 'media_cache_meta_';

// How often to re-check the backend for a fresh copy of the SAME url.
// Bump this to 10 * 60 * 1000 for 10 minutes, or much higher (e.g. 24h)
// once offers are stable in production — media rarely changes as often
// as JSON data does.
const DEFAULT_MAX_AGE = 5 * 60 * 1000; // 5 minutes

let dirEnsured = false;
const ensureCacheDir = async () => {
  if (dirEnsured) return;
  const exists = await RNFS.exists(CACHE_DIR);
  if (!exists) await RNFS.mkdir(CACHE_DIR);
  dirEnsured = true;
};

// Cheap deterministic hash so the same remote URL always maps to the
// same local filename (lets us dedupe + reuse across app restarts).
const hashUrl = (url) => {
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    hash = (hash << 5) - hash + url.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
};

const getExtension = (url) => {
  const clean = url.split('?')[0];
  const parts = clean.split('.');
  return parts.length > 1 ? parts.pop() : 'dat';
};

/**
 * Returns a local `file://` URI for the given remote media URL.
 * - First call: downloads the file to disk, returns the local path.
 * - Subsequent calls within `maxAgeMs`: returns the cached local path
 *   immediately, WITHOUT hitting the network.
 * - After `maxAgeMs` expires: re-downloads once, refreshing the cache.
 * - On any failure: falls back to the original remote URL so playback
 *   never breaks, it just won't be cached that time.
 */
export const getCachedMediaUri = async (remoteUrl, maxAgeMs = DEFAULT_MAX_AGE) => {
  if (!remoteUrl) return remoteUrl;

  try {
    await ensureCacheDir();

    const fileName = `${hashUrl(remoteUrl)}.${getExtension(remoteUrl)}`;
    const localPath = `${CACHE_DIR}/${fileName}`;
    const metaKey = `${META_KEY_PREFIX}${fileName}`;

    const [fileExists, lastFetch] = await Promise.all([
      RNFS.exists(localPath),
      AsyncStorage.getItem(metaKey),
    ]);

    const isFresh = lastFetch && Date.now() - parseInt(lastFetch, 10) < maxAgeMs;

    if (fileExists && isFresh) {
      return `file://${localPath}`;
    }

    // Not cached, or cache expired — (re)download.
    await RNFS.downloadFile({
      fromUrl: remoteUrl,
      toFile: localPath,
    }).promise;

    await AsyncStorage.setItem(metaKey, Date.now().toString());
    return `file://${localPath}`;
  } catch (error) {
    console.log('[mediaCache] falling back to remote URL for', remoteUrl, error);
    return remoteUrl;
  }
};

/**
 * Optional maintenance helper — wipe the whole media cache.
 * Handy for a debug menu / "Clear cache" button.
 */
export const clearMediaCache = async () => {
  try {
    const exists = await RNFS.exists(CACHE_DIR);
    if (exists) {
      await RNFS.unlink(CACHE_DIR);
      dirEnsured = false;
    }

    const keys = await AsyncStorage.getAllKeys();
    const mediaKeys = keys.filter((k) => k.startsWith(META_KEY_PREFIX));
    if (mediaKeys.length) {
      await AsyncStorage.multiRemove(mediaKeys);
    }
  } catch (error) {
    console.log('[mediaCache] failed to clear cache:', error);
  }
};