import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import HomeScreen from '../screens/HomeScreen';
import TrackingScreen from '../screens/TrackingScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationScreen from '../screens/NotificationScreen';
import RatesScreen from '../screens/RatesScreens';
import SupportScreen from '../screens/SupportScreen';
import WalletScreen from '../screens/WalletScreen';

// Additional screens to be nested in tabs
import RequestCargoScreen from '../screens/RequestCargoScreen';
import MyRequestsScreen from '../screens/MyRequestsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import MapPickerScreen from '../screens/MapPickerScreen';
import EditProfileScreen from '../screens/EditProfileScreen';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home:     { focused: 'home',     unfocused: 'home-outline' },
  Tracking: { focused: 'navigate', unfocused: 'navigate-outline' },
  History:  { focused: 'time',     unfocused: 'time-outline' },
  Profile:  { focused: 'person',   unfocused: 'person-outline' },
  Support:  { focused: 'headset',  unfocused: 'headset-outline' },
};

// Hidden tab config — reused for screens appearing in navigation but not bar
const HIDDEN_TAB = {
  tabBarItemStyle: { display: 'none' },
  tabBarButton: () => null,
};

export default function BottomTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          height: 70 + (insets.bottom > 0 ? insets.bottom - 10 : 0),
          paddingBottom: insets.bottom > 0 ? insets.bottom - 10 : 10,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          backgroundColor: COLORS.white,
          elevation: 15,
          shadowColor: COLORS.shadow,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 15,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name];
          if (!icons) return null;
          const iconName = focused ? icons.focused : icons.unfocused;
          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Tracking" component={TrackingScreen} />
      <Tab.Screen name="History" component={HistoryScreen} options={HIDDEN_TAB}/>
      <Tab.Screen name="Support" component={SupportScreen}  />
      <Tab.Screen name="Profile" component={ProfileScreen} />

      {/* Hidden tabs — accessible via navigation but not shown in bar */}
      <Tab.Screen name="Notification" component={NotificationScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="RatesDetails" component={RatesScreen} options={HIDDEN_TAB} />

      <Tab.Screen name="Wallet" component={WalletScreen} options={HIDDEN_TAB} />

      {/* New functional screens moved here (to keep bottom bar visible) */}
      <Tab.Screen name="RequestCargo" component={RequestCargoScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="MyRequests" component={MyRequestsScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="Payment" component={PaymentScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="MapPicker" component={MapPickerScreen} options={HIDDEN_TAB} />
      <Tab.Screen name="EditProfile" component={EditProfileScreen} options={HIDDEN_TAB} />
    </Tab.Navigator>
  );
}
