import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEYS = {
  PROFILE: 'cached_profile',
  OFFERS: 'cached_offers',
  LAST_FETCH_PROFILE: 'last_fetch_profile',
  LAST_FETCH_OFFERS: 'last_fetch_offers',
};

// 5 minutes default
const DEFAULT_MAX_AGE = 5 * 60 * 1000;

export const getCachedData = async (dataKey, timeKey, maxAgeMs = DEFAULT_MAX_AGE) => {
  try {
    const lastFetch = await AsyncStorage.getItem(timeKey);
    const now = Date.now();
    
    if (lastFetch && (now - parseInt(lastFetch, 10)) < maxAgeMs) {
      const data = await AsyncStorage.getItem(dataKey);
      if (data) {
        return JSON.parse(data);
      }
    }
  } catch (error) {
    console.log(`Error reading cache for ${dataKey}:`, error);
  }
  return null;
};

export const setCachedData = async (dataKey, timeKey, data) => {
  try {
    await AsyncStorage.setItem(dataKey, JSON.stringify(data));
    await AsyncStorage.setItem(timeKey, Date.now().toString());
  } catch (error) {
    console.log(`Error writing cache for ${dataKey}:`, error);
  }
};

// ==========================================
// PROFILE CACHE
// ==========================================

export const getProfileCache = async (maxAgeMs = DEFAULT_MAX_AGE) => {
  return getCachedData(CACHE_KEYS.PROFILE, CACHE_KEYS.LAST_FETCH_PROFILE, maxAgeMs);
};

export const setProfileCache = async (profileData) => {
  return setCachedData(CACHE_KEYS.PROFILE, CACHE_KEYS.LAST_FETCH_PROFILE, profileData);
};

export const updateProfileCache = async (updaterFn) => {
  try {
    const currentDataStr = await AsyncStorage.getItem(CACHE_KEYS.PROFILE);
    if (currentDataStr) {
      const currentData = JSON.parse(currentDataStr);
      const updatedData = updaterFn(currentData);
      await setProfileCache(updatedData);
    }
  } catch (error) {
    console.log('Error updating profile cache:', error);
  }
};

// ==========================================
// OFFERS CACHE
// ==========================================

export const getOffersCache = async (maxAgeMs = DEFAULT_MAX_AGE) => {
  return getCachedData(CACHE_KEYS.OFFERS, CACHE_KEYS.LAST_FETCH_OFFERS, maxAgeMs);
};

export const setOffersCache = async (offersData) => {
  return setCachedData(CACHE_KEYS.OFFERS, CACHE_KEYS.LAST_FETCH_OFFERS, offersData);
};

// ==========================================
// CLEAR (e.g. on logout / session expiry)
// ==========================================

export const clearProfileCache = async () => {
  try {
    await AsyncStorage.multiRemove([CACHE_KEYS.PROFILE, CACHE_KEYS.LAST_FETCH_PROFILE]);
  } catch (error) {
    console.log('Error clearing profile cache:', error);
  }
};
