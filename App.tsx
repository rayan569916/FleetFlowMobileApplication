import React, { JSX } from 'react';
import './android/app/src/localization/i18n';
import AppNavigator from './android/app/src/screens/AppNavigator';
import { AlertProvider } from './android/app/src/context/AlertContext';
import AlertModal from './android/app/src/components/AlertModal';
import AppUpdateChecker from './android/app/src/components/AppUpdateChecker';

function App(): JSX.Element {
  return (
    <AlertProvider>
      <AppUpdateChecker />
      <AppNavigator />
    </AlertProvider>
  );
}

export default App;
