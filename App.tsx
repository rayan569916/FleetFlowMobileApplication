import React, { JSX } from 'react';
import AppNavigator from './android/app/src/screens/AppNavigator';
import { AlertProvider } from './android/app/src/context/AlertContext';
import AlertModal from './android/app/src/components/AlertModal';

function App(): JSX.Element {
  return (
    <AlertProvider>
      <AppNavigator />
      <AlertModal />
    </AlertProvider>
  );
}

export default App;