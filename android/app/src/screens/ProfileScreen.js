import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ImageBackground,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getProfileCache, setProfileCache, clearProfileCache } from '../utils/cacheUtils';
import { API_URL } from '@env';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, SHADOW } from '../constants/theme';
import { useAlert } from '../context/AlertContext';
import GuestGate from '../components/GuestGate';

const { width } = Dimensions.get('window');
const backgroundImage = require('../assets/icons/bg-new.png');
const logoImage = require('../assets/icons/app-logo.png');
const profileCardBg = require('../assets/icons/profile-card-bg.png');

const stats = [
  {
    id: 'shipments',
    icon: 'cube-outline',
    value: '12',
    labelKey: 'profile.stats.totalShipments',
  },
  { id: 'transit', icon: 'car-outline', value: '5', labelKey: 'profile.stats.inTransit' },
  { id: 'delivered', icon: 'checkmark-circle', value: '7', labelKey: 'profile.stats.delivered' },
  { id: 'pending', icon: 'star', value: '3', labelKey: 'profile.stats.pending' },
];

const menuItems = [
  {
    id: 'profile',
    icon: 'person-circle-outline',
    titleKey: 'profile.menu.myProfile.title',
    subtitleKey: 'profile.menu.myProfile.subtitle',
    route: 'EditProfile',
  },
  {
    id: 'address',
    icon: 'location',
    titleKey: 'profile.menu.addressBook.title',
    subtitleKey: 'profile.menu.addressBook.subtitle',
    route: 'MapPicker',
  },
  // {
  //   id: 'shipments',
  //   icon: 'cube-outline',
  //   title: 'My Shipments',
  //   subtitle: 'Track and view your shipments',
  //   route: 'MyRequests',
  // },
  // {
  //   id: 'notifications',
  //   icon: 'notifications-outline',
  //   title: 'Notifications',
  //   subtitle: 'Stay updated with latest news',
  //   route: 'Notification',
  // },
  // {
  //   id: 'payment',
  //   icon: 'card-outline',
  //   title: 'Payment Methods',
  //   subtitle: 'Manage your payment options',
  //   route: 'Payment',
  // },
  {
    id: 'language',
    icon: 'globe-outline',
    titleKey: 'profile.menu.language.title',
    subtitleKey: 'profile.menu.language.subtitle',
    route: 'Language',
  },
  {
    id: 'support',
    icon: 'headset',
    titleKey: 'profile.menu.support.title',
    subtitleKey: 'profile.menu.support.subtitle',
    route: 'Support',
  },
  // {
  //   id: 'about',
  //   icon: 'information-circle',
  //   title: 'About Us',
  //   subtitle: 'Know more about Cargo Logistics',
  //   dummy: true,
  // },
];

const ProfileScreen = () => {
  const { t } = useTranslation();
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(user?.name || '');

  const fetchProfile = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setUser(null);
        return;
      }

      // Try cache first
      const cachedProfile = await getProfileCache();
      if (cachedProfile) {
        setUser(cachedProfile);
      }

      // Fetch from API if missing or expired
      if (!cachedProfile) {
        const response = await axios.get(
          `${API_URL}/api/mobile/auth_mobile/profile`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setUser(response.data);
        await setProfileCache(response.data);
      }
    } catch (error) {
      console.log('Profile fetch error:', error);
      showAlert({
        title: t('profile.errors.loadFailedTitle'),
        message: t('profile.errors.loadFailedMessage'),
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showAlert]);
  /*
   * Avatar initials
   */
  const getInitials = () => {
    if (!name) return 'U';

    const parts = name.trim().split(' ');

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return (
      parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  };

  useEffect(() => {
    fetchProfile();
    const unsubscribe = navigation.addListener('focus', fetchProfile);
    return unsubscribe;
  }, [fetchProfile, navigation]);

  const showComingSoon = title => {
    showAlert({
      title,
      message: t('common.comingSoonMessage'),
      type: 'info',
    });
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await clearProfileCache();
    navigation.navigate('Intro');
  };

  const handleMenuPress = item => {
    if (item.dummy || !item.route) {
      showComingSoon(t(item.titleKey));
      return;
    }

    if (item.route === 'EditProfile') {
      navigation.navigate(item.route, { user });
      return;
    }

    navigation.navigate(item.route);
  };

  if (loading) {
    return (
      <GuestGate message={t('profile.guestGateMessage')}>
        <View style={[styles.container, styles.centered]}>
          <Image source={backgroundImage} style={styles.backgroundImage} />
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </GuestGate>
    );
  }

  return (
    <GuestGate message={t('profile.guestGateMessage')}>
      <View style={styles.container}>
        <Image source={backgroundImage} style={styles.backgroundImage} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 8 },
          ]}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.circleButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.85}
            >
              <Icon name="arrow-back" size={21} color={COLORS.primary} />
            </TouchableOpacity>

            <View style={styles.logoWrap}>
              {/* Logo icon */}
              <Image
                source={logoImage}
                style={styles.logoIcon}
                resizeMode="contain"
              />

              {/* Brand text */}
              <View style={styles.brandTextWrap}>
                <Text style={styles.captainText}>{t('home.brand.captain')}</Text>

                <View style={styles.cargoRow}>
                  <View style={styles.cargoLine} />

                  <Text style={styles.cargoText}>{t('home.brand.cargo')}</Text>

                  <View style={styles.cargoLine} />
                </View>

                <Text style={styles.tagline}>{t('home.brand.tagline')}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.circleButton}
              onPress={() => navigation.navigate('Notification')}
              activeOpacity={0.85}
            >
              <Icon
                name="notifications-outline"
                size={21}
                color={COLORS.primary}
              />
              <View style={styles.notifBadge} />
            </TouchableOpacity>
          </View>

          <ImageBackground
            source={profileCardBg}
            style={styles.profileCard}
            imageStyle={styles.profileCardImage}
          >
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials()}</Text>
              </View>
              <TouchableOpacity
                style={styles.cameraButton}
                onPress={() => showComingSoon(t('profile.profilePhoto'))}
                activeOpacity={0.85}
              >
                <Icon name="camera" size={12} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.userName} numberOfLines={1}>
                {user?.name || t('profile.user')}
              </Text>
              <ProfileLine icon="person" text={t('profile.customer')} />
              <ProfileLine icon="mail" text={user?.email || t('profile.notAvailable')} />
              <ProfileLine icon="call" text={user?.phone || t('profile.notSet')} />
            </View>

            <TouchableOpacity
              style={styles.editProfileButton}
              onPress={() => navigation.navigate('EditProfile', { user })}
              activeOpacity={0.86}
            >
              <Icon name="pencil" size={12} color={COLORS.accent} />
              <Text style={styles.editProfileText}>{t('profile.editProfile')}</Text>
            </TouchableOpacity>
          </ImageBackground>

          <View style={styles.statsCard}>
            {stats.map((item, index) => (
              <View
                key={item.id}
                style={[styles.statItem, index > 0 && styles.statDivider]}
              >
                <View style={styles.statIcon}>
                  <Icon name={item.icon} size={17} color={COLORS.primary} />
                </View>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                  {t(item.labelKey)}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.menuList}>
            {menuItems.map(item => (
              <ProfileMenuItem
                key={item.id}
                item={item}
                onPress={() => handleMenuPress(item)}
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.86}
          >
            <Icon name="log-out-outline" size={19} color={COLORS.white} />
            <Text style={styles.logoutText}>{t('profile.logOut')}</Text>
            <View style={styles.logoutArrow}>
              <Icon name="chevron-forward" size={18} color={COLORS.white} />
            </View>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </GuestGate>
  );
};

const ProfileLine = ({ icon, text }) => (
  <View style={styles.profileLine}>
    <Icon name={icon} size={10} color={COLORS.white} />
    <Text style={styles.profileLineText} numberOfLines={1}>
      {text}
    </Text>
  </View>
);

const ProfileMenuItem = ({ item, onPress }) => {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.86}
    >
      <View style={styles.menuIconWrap}>
        <Icon name={item.icon} size={18} color={COLORS.primary} />
      </View>
      <View style={styles.menuTextWrap}>
        <Text style={styles.menuTitle}>{t(item.titleKey)}</Text>
        <Text style={styles.menuSubtitle} numberOfLines={1}>
          {t(item.subtitleKey)}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color="#9CA3AF" />
    </TouchableOpacity>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 106,
  },
  header: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.76)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(108,52,131,0.08)',
  },
  logo: {
    width: Math.min(width * 0.55, 230),
    height: 58,
  },
  notifBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
    borderWidth: 1,
    borderColor: COLORS.white,
  },
  profileCard: {
    minHeight: 112,
    borderRadius: 18,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    ...SHADOW.base,
  },
  profileCardImage: {
    borderRadius: 18,
    resizeMode: 'cover',
  },
  avatarWrap: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.accent,
  },
  cameraButton: {
    position: 'absolute',
    right: -1,
    bottom: 2,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 14,
    paddingRight: 78,
  },
  userName: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4,
  },
  profileLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  profileLineText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 7,
    flex: 1,
  },
  editProfileButton: {
    position: 'absolute',
    right: 13,
    top: 17,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  editProfileText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 5,
  },
  statsCard: {
    marginTop: 10,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    minHeight: 75,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    ...SHADOW.soft,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: '#D1D5DB',
  },
  statIcon: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: '#F0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statValue: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  statLabel: {
    color: COLORS.secondary,
    fontSize: 8,
    fontWeight: '700',
    marginTop: 1,
  },
  menuList: {
    marginTop: 15,
    gap: 9,
  },
  menuItem: {
    minHeight: 58,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    ...SHADOW.soft,
  },
  menuIconWrap: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#F0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: '900',
  },
  menuSubtitle: {
    color: '#8B7B99',
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
  },
  logoutButton: {
    alignSelf: 'center',
    width: width * 0.64,
    maxWidth: 260,
    height: 46,
    marginTop: 17,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...SHADOW.base,
  },
  logoutText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '900',
    marginLeft: 8,
  },
  logoutArrow: {
    position: 'absolute',
    right: 0,
    width: 54,
    height: 46,
    borderTopLeftRadius: 23,
    borderBottomLeftRadius: 23,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: 5,
  },

  logoIcon: {
    width: 48,
    height: 48,
    alignItems: 'right',
  },

  brandTextWrap: {
    alignItems: 'left',
    justifyContent: 'center',

    marginLeft: 3,
  },

  captainText: {
    color: COLORS.primary,

    fontSize: 22,
    lineHeight: 23,

    fontWeight: '900',

    letterSpacing: 1.2,
  },
  cargoRow: {
    flexDirection: 'row',
    alignItems: 'center',

    marginTop: -1,
  },

  cargoLine: {
    width: 15,
    height: 1,

    backgroundColor: COLORS.accent,

    marginHorizontal: 4,
  },

  cargoText: {
    color: COLORS.accent,

    fontSize: 15,
    lineHeight: 17,

    fontWeight: '800',

    letterSpacing: 1.5,
  },

  tagline: {
    marginTop: 3,

    color: COLORS.secondary,

    fontSize: 5.5,
    lineHeight: 7,

    fontWeight: '700',

    letterSpacing: 1.1,
  },

  avatar: {
    width: 67,
    height: 67,

    borderRadius: 33.5,

    backgroundColor: '#6421B5',

    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: COLORS.white,

    fontSize: 25,

    fontWeight: '800',
  },
});
