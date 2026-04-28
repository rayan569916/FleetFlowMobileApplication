import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions

} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { PROFILE_MENU_ITEMS } from '../constants/dummyData';
import MenuRow from '../components/MenuRow';
import InfoRow from '../components/InfoRow';
import { useAlert } from '../context/AlertContext';
import AppBackground from '../components/AppBackground';

const { width } = Dimensions.get('window');

const ProfileScreen = () => {
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchProfile();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        navigation.navigate('Login');
        return;
      }

      const response = await axios.get(`${API_URL}/api/mobile/auth_mobile/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      console.log('Profile fetch error:', error);
      showAlert({
        title: 'Error',
        message: 'Failed to load profile data. Please try again later.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    navigation.navigate('Intro');
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile', { user });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppBackground />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingBottom: 40,
          flexGrow: 1,   // 🔥 IMPORTANT
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
      <View style={styles.header}>
        {/* Decorative Background Elements for Header */}
        <View style={styles.headerCircle1} />
        <View style={styles.headerCircle2} />
        <View style={styles.headerDot} />
        <View style={styles.profileImageContainer}>
          <Image
            source={{ uri: user?.avatar || 'https://ui-avatars.com/api/?name=' + (user?.name || 'User') + '&background=random' }}
            style={styles.profileImage}
          />
          <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
            <Icon name="pencil" size={18} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.userName}>{user?.name || 'Loading...'}</Text>
        <Text style={styles.userRole}>Customer</Text>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Deliveries</Text>
        </View>
        <View style={[styles.statBox, styles.borderLeft]}>
          <Text style={styles.statNumber}>5.0</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
        <View style={[styles.statBox, styles.borderLeft]}>
          <Text style={styles.statNumber}>New</Text>
          <Text style={styles.statLabel}>Status</Text>
        </View>
      </View>

      {/* Details Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.infoCard}>
          <InfoRow icon="mail-outline" label="Email" value={user?.email || 'N/A'} />
          <InfoRow icon="call-outline" label="Phone" value={user?.phone || 'Not set'} />
          <InfoRow icon="location-outline" label="Location" value={user?.location?.address || 'Not set'} />
        </View>
      </View>

      {/* Settings/Actions */}
      <View style={styles.section}>
        {PROFILE_MENU_ITEMS.map((item) => (
          <MenuRow key={item.id} icon={item.icon} label={item.label} />
        ))}
        <MenuRow
          icon="log-out-outline"
          label="Logout"
          color={COLORS.dangerBright}
          onPress={handleLogout}
          isLast
        />
      </View>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: {
    backgroundColor: COLORS.primary,
    paddingBottom: 40,
    paddingTop: 10,
    alignItems: 'center',
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
    overflow: 'hidden',
    paddingHorizontal: SPACING.lg,
  },
  headerCircle1: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: COLORS.secondary,
    opacity: 0.6,
    top: -width * 0.2,
    right: -width * 0.2,
  },
  headerCircle2: {
    position: 'absolute',
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: COLORS.accent,
    opacity: 0.2,
    bottom: -width * 0.1,
    left: -width * 0.2,
  },
  headerDot: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.YELLOW,
    opacity: 0.5,
    top: 50,
    left: width * 0.55,
  },
  profileImageContainer: { position: 'relative' },
  profileImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: COLORS.accent,
  },
  editButton: {
    position: 'absolute',
    bottom: 0,
    right: 5,
    backgroundColor: COLORS.white,
    padding: 8,
    borderRadius: 20,
    ...SHADOW.base,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.md,
  },
  userRole: {
    fontSize: FONTS.body,
    color: COLORS.accent,
    marginTop: SPACING.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginTop: -30,
    paddingVertical: SPACING.lg,
    elevation: 8, // Adjust elevation to match SHADOW.base if needed
    ...SHADOW.base,
  },
  statBox: { flex: 1, alignItems: 'center' },
  borderLeft: { borderLeftWidth: 1, borderLeftColor: COLORS.borderLight },
  statNumber: { fontSize: FONTS.large, fontWeight: 'bold', color: COLORS.primary },
  statLabel: { fontSize: FONTS.small, color: COLORS.textLight },
  section: { marginTop: SPACING.xl, paddingHorizontal: SPACING.lg },
  sectionTitle: { fontSize: FONTS.large, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.sm },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    elevation: 2,
  },
});