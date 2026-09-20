import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TouchableOpacity, View, Text, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import BottomTabs from '../navigation/BottomTabs';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import IntroScreen from '../screens/IntroScreen';
import RequestCargoScreen from '../screens/RequestCargoScreen';
import MyRequestsScreen from '../screens/MyRequestsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import MapPickerScreen from '../screens/MapPickerScreen';
import { loadSavedLanguage } from '../localization/language';
import { useTranslation } from 'react-i18next';
import { navigationRef } from '../navigation/navigationRef';
import { ToastProvider } from '../context/ToastContext';
import { AlertProvider } from '../context/AlertContext';
import '../services/sessionExpiry';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import LanguageScreen from './LanguageScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Intro');

  useEffect(() => {
    const checkToken = async () => {
      try {
        await loadSavedLanguage();

        const token = await AsyncStorage.getItem('token');
        if (token) {
          setInitialRoute('HomeTabs');
        }
      } catch (err) {
        console.log('Token check error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    checkToken();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AlertProvider>
        <ToastProvider>
          <NavigationContainer ref={navigationRef}>
            <Stack.Navigator initialRouteName={initialRoute}>
              <Stack.Screen
                name="Intro"
                component={IntroScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="SignUp"
                component={SignupScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="ForgotPassword"
                component={ForgotPasswordScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="MapPicker"
                component={MapPickerScreen}
                options={{ title: t('mapPicker.screenTitle') }}
              />
              <Stack.Screen
                name="HomeTabs"
                component={BottomTabs}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Language"
                component={LanguageScreen}
                options={{ headerShown: false }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </ToastProvider>
      </AlertProvider>
    </SafeAreaProvider>
  );
}
