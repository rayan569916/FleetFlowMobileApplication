import React, { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import SpInAppUpdates, {
  IAUUpdateKind,
} from 'sp-react-native-in-app-updates';
import { useAlert } from '../context/AlertContext';

const inAppUpdates = new SpInAppUpdates(false);

export default function AppUpdateChecker(): null {
  const { t } = useTranslation();
  const { showAlert } = useAlert();
  const appState = useRef(AppState.currentState);
  const checking = useRef(false);
  const dismissedForSession = useRef(false);

  const startUpdate = async () => {
    try {
      await inAppUpdates.startUpdate({
        updateType: IAUUpdateKind.IMMEDIATE,
      });
    } catch (error) {
      console.log('Start update failed:', error);
    }
  };

  const checkForAppUpdate = async () => {
    if (Platform.OS !== 'android') {
      return;
    }

    // Prevent multiple checks at the same time
    if (checking.current || dismissedForSession.current) {
      return;
    }

    checking.current = true;

    try {
      console.log('Checking for app update...');

      const result = await inAppUpdates.checkNeedsUpdate();

      console.log('App update result:', result);

      if (result.shouldUpdate) {
        console.log('New version available');

        showAlert({
          title: t('appUpdate.title'),
          message: t('appUpdate.message'),
          type: 'info',
          confirmText: t('appUpdate.updateNow'),
          cancelText: t('appUpdate.later'),
          onConfirm: startUpdate,
          onCancel: () => {
            dismissedForSession.current = true;
          },
        });
      }
    } catch (error) {
      console.log('App update check failed:', error);
    } finally {
      checking.current = false;
    }
  };

  useEffect(() => {
    // Check when app starts
    checkForAppUpdate();

    const subscription = AppState.addEventListener(
      'change',
      nextAppState => {
        const previousState = appState.current;

        // App came back from background
        if (
          (previousState === 'background' ||
            previousState === 'inactive') &&
          nextAppState === 'active'
        ) {
          checkForAppUpdate();
        }

        appState.current = nextAppState;
      },
    );

    return () => {
      subscription.remove();
    };
  }, []);

  return null;
}
