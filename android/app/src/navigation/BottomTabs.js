import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../constants/theme';
import HomeScreen from '../screens/HomeScreen';
import TrackingScreen from '../screens/TrackingScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationScreen from '../screens/NotificationScreen';
import RatesScreen from '../screens/RatesScreens';
import SupportScreen from '../screens/SupportScreen';
import WalletScreen from '../screens/WalletScreen';
import LanguageScreen from '../screens/LanguageScreen';

// Additional screens to be nested in tabs
import RequestCargoScreen from '../screens/RequestCargoScreen';
import MyRequestsScreen from '../screens/MyRequestsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import MapPickerScreen from '../screens/MapPickerScreen';
import EditProfileScreen from '../screens/EditProfileScreen';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: { focused: 'home', unfocused: 'home-outline' },
  Tracking: { focused: 'navigate', unfocused: 'navigate-outline' },
  MyRequests: { focused: 'reader', unfocused: 'reader-outline' },
  Profile: { focused: 'person', unfocused: 'person-outline' },
};

const HIDDEN_TAB = {
  tabBarItemStyle: { display: 'none' },
  tabBarButton: () => null,
};

const CenterRequestButton = ({ onPress, accessibilityState }) => (
  <TouchableOpacity
    style={styles.centerButtonWrap}
    onPress={onPress}
    activeOpacity={0.86}
  >
    <View
      style={[
        styles.centerButton,
        accessibilityState?.selected && styles.centerButtonActive,
      ]}
    >
      <Icon name="add" size={30} color={COLORS.white} />
    </View>
  </TouchableOpacity>
);

const requestCargoOptions = {
  tabBarLabel: '',
  tabBarButton: CenterRequestButton,
};

const getTabBarIcon = routeName => ({ focused, color, size }) => {
  if (routeName === 'RequestCargo') return null;

  const icons = TAB_ICONS[routeName];
  if (!icons) return null;
  const iconName = focused ? icons.focused : icons.unfocused;
  return <Icon name={iconName} size={size - 2} color={color} />;
};

export default function BottomTabs() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: insets.bottom > 0 ? insets.bottom - 2 : 10,
          height: 64,
          paddingBottom: 8,
          paddingTop: 9,
          borderTopWidth: 0,
          borderRadius: 32,
          backgroundColor: COLORS.white,
          elevation: 15,
          shadowColor: COLORS.secondary,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.12,
          shadowRadius: 18,
        },
        tabBarLabelStyle: {
          fontSize: 9,
          fontWeight: '700',
          marginTop: 0,
        },
        tabBarItemStyle: {
          height: 48,
        },
        tabBarIcon: getTabBarIcon(route.name),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: t('navigation.home') }} />
      <Tab.Screen
        name="Tracking"
        component={TrackingScreen}
        options={{ tabBarLabel: t('navigation.track') }}
      />
      <Tab.Screen
        name="RequestCargo"
        component={RequestCargoScreen}
        initialParams={{ triggerModal: true }}
        options={requestCargoOptions}
      />
      <Tab.Screen
        name="MyRequests"
        component={MyRequestsScreen}
        options={{ tabBarLabel: t('navigation.myRequests') }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: t('navigation.profile') }} />

      <Tab.Screen name="History" component={HistoryScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="Support" component={SupportScreen} options={HIDDEN_TAB} />
      <Tab.Screen
        name="Notification"
        component={NotificationScreen}
        options={HIDDEN_TAB}
      />
      <Tab.Screen
        name="RatesDetails"
        component={RatesScreen}
        options={HIDDEN_TAB}
      />
      <Tab.Screen name="Language" component={LanguageScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="Wallet" component={WalletScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="Payment" component={PaymentScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="MapPicker" component={MapPickerScreen} options={HIDDEN_TAB} />
      <Tab.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={HIDDEN_TAB}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  centerButtonWrap: {
    top: -22,
    alignItems: 'center',
    justifyContent: 'center',
    width: 74,
  },
  centerButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.9)',
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 10,
  },
  centerButtonActive: {
    backgroundColor: COLORS.secondary,
  },
});
