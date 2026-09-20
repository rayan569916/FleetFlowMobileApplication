import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../localization/i18n';
import { resetToLogin } from '../navigation/navigationRef';
import { clearProfileCache } from '../utils/cacheUtils';

/*
 * Bridges this plain-JS interceptor to the React-rendered Toast component,
 * which registers its `showToast` here once it mounts (see ToastContext).
 */
let toastHandler = null;

export function registerToastHandler(fn) {
  toastHandler = fn;
}

let isHandlingExpiry = false;

axios.interceptors.response.use(
  response => response,
  async error => {
    const status = error?.response?.status;

    if (status === 401 && !isHandlingExpiry) {
      isHandlingExpiry = true;

      try {
        const hadToken = await AsyncStorage.getItem('token');

        // Only treat this as a session expiry if the user was actually
        // logged in — a 401 from the login/signup screens themselves
        // (wrong credentials) should just surface as a normal error.
        if (hadToken) {
          await AsyncStorage.removeItem('token');
          await clearProfileCache();

          if (toastHandler) {
            toastHandler(i18n.t('common.sessionExpiredToast'), 'error');
          }

          resetToLogin();
        }
      } finally {
        setTimeout(() => {
          isHandlingExpiry = false;
        }, 1500);
      }
    }

    return Promise.reject(error);
  },
);
