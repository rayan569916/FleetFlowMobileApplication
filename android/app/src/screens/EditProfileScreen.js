import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ImageBackground,
  Image,
  StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';

import { useTranslation } from 'react-i18next';
import { updateProfileCache } from '../utils/cacheUtils';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

/* ============================================================
   TEMPORARY BACKGROUND IMAGE
   Replace this later with your local asset:

   const PROFILE_BACKGROUND = require('../assets/images/profile-bg.png');
   ============================================================ */

const PROFILE_BACKGROUND = require('../assets/icons/bg-new.png');
const EditProfileScreen = () => {
  const { t } = useTranslation();
  const { showAlert } = useAlert();
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = route.params || {};

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.location?.address || '');

  const [location, setLocation] = useState(
    user?.location
      ? {
          latitude: user.location.lat ?? user.location.latitude ?? null,
          longitude: user.location.lng ?? user.location.longitude ?? null,
          address: user.location.address || '',
          placeId:
            user.location.place_id ||
            user.location.placeId ||
            '',
        }
      : null,
  );

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (route.params?.selectedLocation) {
      setLocation(route.params.selectedLocation);
      setAddress(route.params.selectedLocation.address || '');
    }
  }, [route.params?.selectedLocation]);

  const getLocationLabel = () => {
    if (!location) return t('editProfile.tapToChangeLocation');

    if (location.address) {
      return location.address;
    }

    if (
      location.latitude != null &&
      location.longitude != null
    ) {
      return `${location.latitude}, ${location.longitude}`;
    }

    return t('editProfile.locationSelected');
  };

  const handleUpdate = async () => {
    if (!name || !phone) {
      showAlert({
        title: t('editProfile.errors.requiredTitle'),
        message: t('editProfile.errors.requiredMessage'),
        type: 'error',
      });
      return;
    }

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');

      if (location) {
        await axios.post(
          `${API_URL}/api/mobile/auth_mobile/update-location`,
          {
            lat: location.latitude ?? location.lat,
            lng: location.longitude ?? location.lng,
            address: location.address || address || '',
            place_id:
              location.placeId ||
              location.place_id ||
              null,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
      }

      await axios.put(
        `${API_URL}/api/mobile/auth_mobile/profile`,
        {
          name,
          phone,
          address,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      await updateProfileCache(prev => ({
        ...prev,
        name,
        phone,
        address,

        ...(location
          ? {
              location: {
                address:
                  location.address ||
                  address ||
                  '',
                lat:
                  location.latitude ??
                  location.lat,
                lng:
                  location.longitude ??
                  location.lng,
                place_id:
                  location.placeId ||
                  location.place_id ||
                  null,
              },
            }
          : {}),
      }));

      showAlert({
        title: t('editProfile.errors.updateSuccessTitle'),
        message: t('editProfile.errors.updateSuccessMessage'),
        type: 'success',
        onConfirm: () => navigation.goBack(),
      });
    } catch (error) {
      console.log('Update profile error:', error);

      showAlert({
        title: t('editProfile.errors.updateFailedTitle'),
        message: t('editProfile.errors.updateFailedMessage'),
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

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
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  };

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      {/* ======================================================
          BACKGROUND
          ====================================================== */}

      <ImageBackground
        source={PROFILE_BACKGROUND}
        style={styles.background}
        resizeMode="cover"
      >
        {/* Purple/white overlay to match screenshot */}
        <View style={styles.backgroundOverlay} />

        {/* ====================================================
            HEADER
            ==================================================== */}

        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={() => navigation.goBack()}
          >
            <Icon
              name="arrow-back"
              size={22}
              color="#4D1290"
            />
          </TouchableOpacity>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>
              {t('editProfile.title')}
            </Text>

            <Text style={styles.headerSubtitle}>
              {t('editProfile.subtitle')}
            </Text>
          </View>
        </View>

        {/* ====================================================
            CONTENT
            ==================================================== */}

        <KeyboardAvoidingView
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : undefined
          }
          style={styles.keyboardContainer}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.profileCard}>

              {/* =================================================
                  AVATAR
                  ================================================= */}

              <View style={styles.avatarSection}>
                <View style={styles.avatarOuter}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {getInitials()}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.cameraButton}
                    activeOpacity={0.8}
                    onPress={() => {}}
                  >
                    <Icon
                      name="camera"
                      size={16}
                      color={COLORS.white}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.profileNameArea}>
                  <Text style={styles.profileName}>
                    {name || t('editProfile.user')}
                  </Text>

                  <View style={styles.roleBadge}>
                    <Text style={styles.roleText}>
                      {t('editProfile.roleBadge')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* =================================================
                  FULL NAME
                  ================================================= */}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  {t('editProfile.fullName')}
                </Text>

                <View style={styles.inputWrapper}>
                  <View style={styles.inputIconBox}>
                    <Icon
                      name="person-outline"
                      size={19}
                      color="#6421B5"
                    />
                  </View>

                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={text => {
                      setName(text);
                    }}
                    placeholder={t('editProfile.fullNamePlaceholder')}
                    placeholderTextColor="#B5AEC2"
                    selectionColor="#6421B5"
                  />
                </View>
              </View>

              {/* =================================================
                  PHONE
                  ================================================= */}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  {t('editProfile.phoneNumber')}
                </Text>

                <View style={styles.inputWrapper}>
                  <View style={styles.inputIconBox}>
                    <Icon
                      name="call-outline"
                      size={19}
                      color="#6421B5"
                    />
                  </View>

                  <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder={t('editProfile.phoneNumberPlaceholder')}
                    placeholderTextColor="#B5AEC2"
                    keyboardType="phone-pad"
                    selectionColor="#6421B5"
                  />
                </View>
              </View>

              {/* =================================================
                  ADDRESS
                  ================================================= */}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  {t('editProfile.address')}
                </Text>

                <View style={styles.inputWrapper}>
                  <View style={styles.inputIconBox}>
                    <Icon
                      name="location-outline"
                      size={19}
                      color="#6421B5"
                    />
                  </View>

                  <TextInput
                    style={[
                      styles.input,
                      styles.addressInput,
                    ]}
                    value={address}
                    onChangeText={setAddress}
                    placeholder={t('editProfile.addressPlaceholder')}
                    placeholderTextColor="#B5AEC2"
                    multiline
                    selectionColor="#6421B5"
                  />
                </View>
              </View>

              {/* =================================================
                  LOCATION
                  ================================================= */}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  {t('editProfile.yourLocation')}
                </Text>

                <TouchableOpacity
                  style={styles.locationButton}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate('MapPicker', {
                      existingLocation: location,
                      returnTo: 'EditProfile',
                    })
                  }
                >
                  <View
                    style={[
                      styles.locationIconBox,
                      location &&
                        styles.locationIconBoxActive,
                    ]}
                  >
                    <Icon
                      name="location-outline"
                      size={20}
                      color={
                        location
                          ? '#10B981'
                          : '#6421B5'
                      }
                    />
                  </View>

                  <View style={styles.locationTextWrap}>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[
                        styles.locationText,
                        location &&
                          styles.locationTextActive,
                      ]}
                    >
                      {location?.address ||
                        (location?.latitude != null &&
                        location?.longitude != null
                          ? `${location.latitude}, ${location.longitude}`
                          : t('editProfile.tapToChangeLocation'))}
                    </Text>

                    {location && (
                      <Text style={styles.locationHint}>
                        {t('editProfile.tapToChangeLocation')}
                      </Text>
                    )}
                  </View>

                  <Icon
                    name="chevron-forward"
                    size={20}
                    color="#8E879A"
                  />
                </TouchableOpacity>
              </View>

              {/* =================================================
                  SAVE BUTTON
                  ================================================= */}

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  loading && styles.saveButtonDisabled,
                ]}
                onPress={handleUpdate}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator
                    color={COLORS.white}
                  />
                ) : (
                  <>
                    <Text style={styles.saveButtonText}>
                      {t('editProfile.saveChanges')}
                    </Text>

                    <View style={styles.saveArrow}>
                      <Icon
                        name="arrow-forward"
                        size={19}
                        color="#D7B5F4"
                      />
                    </View>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* ==================================================
                DECORATIVE BOTTOM SPACE
                ================================================== */}

            <View style={styles.bottomDecoration}>
              <Text style={styles.decorationText}>
                {t('editProfile.decorationTop')}
              </Text>

              <Text style={styles.decorationSubText}>
                {t('editProfile.decorationBottom')}
              </Text>

              <View style={styles.decorationLine} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>

      {/* ========================================================
          BOTTOM NAVIGATION
          ======================================================== */}

      <View style={styles.bottomNav}>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.8}
        >
          <Icon
            name="home-outline"
            size={23}
            color="#716A7C"
          />

          <Text style={styles.navLabel}>
            {t('editProfile.nav.home')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Enquiries')}
          activeOpacity={0.8}
        >
          <Icon
            name="document-text-outline"
            size={22}
            color="#716A7C"
          />

          <Text style={styles.navLabel}>
            {t('editProfile.nav.enquiries')}
          </Text>
        </TouchableOpacity>

        {/* CENTER PLUS */}

        <TouchableOpacity
          style={styles.plusButton}
          activeOpacity={0.85}
          onPress={() => {}}
        >
          <Icon
            name="add"
            size={33}
            color={COLORS.white}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Track')}
          activeOpacity={0.8}
        >
          <Icon
            name="navigate-outline"
            size={23}
            color="#716A7C"
          />

          <Text style={styles.navLabel}>
            {t('editProfile.nav.track')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.8}
        >
          <View style={styles.activeNavIcon}>
            <Icon
              name="person"
              size={20}
              color={COLORS.white}
            />
          </View>

          <Text
            style={[
              styles.navLabel,
              styles.activeNavLabel,
            ]}
          >
            {t('editProfile.nav.profile')}
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
};

export default EditProfileScreen;

/* ==============================================================
   STYLES — scaled up to standard mobile UI proportions
   (roughly 1.4x–1.6x the original values across the board)
   ============================================================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F1FC',
  },

  background: {
    flex: 1,
    width: '100%',
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor:
      'rgba(245, 241, 252, 0.62)',
  },

  /* ============================================================
     HEADER
     ============================================================ */

  header: {
    height: 108,

    paddingTop:
      Platform.OS === 'android' ? 42 : 54,

    paddingHorizontal: 20,

    flexDirection: 'row',
    alignItems: 'center',
  },

  backButton: {
    width: 42,
    height: 42,

    borderRadius: 21,

    backgroundColor:
      'rgba(255,255,255,0.58)',

    borderWidth: 1,
    borderColor:
      'rgba(255,255,255,0.78)',

    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#6C3483',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,

  },

  headerTextWrap: {
    marginLeft: 14,
  },

  headerTitle: {
    color: '#28105B',

    fontSize: 21,
    fontWeight: '800',

    letterSpacing: -0.2,
  },

  headerSubtitle: {
    color: '#887E9A',

    fontSize: 12,

    marginTop: 2,
  },

  keyboardContainer: {
    flex: 1,
  },

  /* ============================================================
     SCROLL
     ============================================================ */

  scrollContent: {
    paddingHorizontal: 16,

    paddingTop: 0,

    paddingBottom: 120,
  },

  /* ============================================================
     MAIN PROFILE CARD
     ============================================================ */

  profileCard: {
    width: '100%',

    borderRadius: 24,

    backgroundColor:
      'rgba(255,255,255,0.76)',

    borderWidth: 1,

    borderColor:
      'rgba(255,255,255,0.90)',

    paddingHorizontal: 18,

    paddingTop: 22,

    paddingBottom: 20,

    shadowColor: '#7951A5',

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.13,

    shadowRadius: 14,



    overflow: 'visible',
  },

  /* ============================================================
     AVATAR
     ============================================================ */

  avatarSection: {
    minHeight: 100,

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 10,
  },

  avatarOuter: {
    width: 78,
    height: 78,

    borderRadius: 39,

    backgroundColor: '#FFE45D',

    alignItems: 'center',
    justifyContent: 'center',

    borderWidth: 2,

    borderColor: '#F4D21D',

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.18,

    shadowRadius: 7,

    elevation: 4,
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

  cameraButton: {
    position: 'absolute',

    right: -3,
    bottom: 0,

    width: 26,
    height: 26,

    borderRadius: 13,

    backgroundColor: '#6421B5',

    alignItems: 'center',
    justifyContent: 'center',

    borderWidth: 2,

    borderColor: '#FFFFFF',
  },

  profileNameArea: {
    marginLeft: 15,

    flex: 1,
  },

  profileName: {
    color: '#32105F',

    fontSize: 19,

    fontWeight: '800',

    marginBottom: 6,
  },

  roleBadge: {
    alignSelf: 'flex-start',

    paddingHorizontal: 11,

    paddingVertical: 4,

    borderRadius: 10,

    backgroundColor:
      'rgba(108,52,131,0.08)',
  },

  roleText: {
    color: '#9B7CB9',

    fontSize: 10.5,

    fontWeight: '600',
  },

  /* ============================================================
     INPUT GROUP
     ============================================================ */

  inputGroup: {
    marginBottom: 15,
  },

  label: {
    color: '#4D1290',

    fontSize: 13,

    fontWeight: '800',

    marginBottom: 7,

    marginLeft: 1,
  },

  inputWrapper: {
    minHeight: 46,

    borderRadius: 12,

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor:
      'rgba(255,255,255,0.45)',

    borderWidth: 1,

    borderColor:
      'rgba(108,52,131,0.10)',

    paddingHorizontal: 7,
  },

  inputIconBox: {
    width: 34,
    height: 34,

    borderRadius: 10,

    backgroundColor:
      'rgba(108,52,131,0.055)',

    alignItems: 'center',
    justifyContent: 'center',
  },

  input: {
    flex: 1,

    minHeight: 44,

    color: '#343044',

    fontSize: 13,

    marginLeft: 9,

    paddingVertical: 0,
  },

  addressInput: {
    minHeight: 44,
  },

  /* ============================================================
     LOCATION
     ============================================================ */

  locationButton: {
    minHeight: 58,

    borderRadius: 12,

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor:
      'rgba(255,255,255,0.48)',

    borderWidth: 1,

    borderColor:
      'rgba(108,52,131,0.10)',

    paddingHorizontal: 7,
  },

  locationIconBox: {
    width: 37,
    height: 37,

    borderRadius: 11,

    backgroundColor:
      'rgba(108,52,131,0.055)',

    alignItems: 'center',
    justifyContent: 'center',
  },

  locationIconBoxActive: {
    backgroundColor:
      'rgba(16,185,129,0.08)',
  },

  locationTextWrap: {
    flex: 1,

    marginLeft: 9,

    minWidth: 0,
  },

  locationText: {
    color: '#8F879A',

    fontSize: 12.5,

    fontWeight: '500',
  },

  locationTextActive: {
    color: '#10A875',

    fontWeight: '600',
  },

  locationHint: {
    color: '#A49AAE',

    fontSize: 10,

    marginTop: 2,
  },

  /* ============================================================
     SAVE BUTTON
     ============================================================ */

  saveButton: {
    height: 50,

    borderRadius: 25,

    backgroundColor: '#6421B5',

    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    marginTop: 2,

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: 5,
    },

    shadowOpacity: 0.28,

    shadowRadius: 8,

    elevation: 4,
  },

  saveButtonDisabled: {
    opacity: 0.7,
  },

  saveButtonText: {
    color: COLORS.white,

    fontSize: 14,

    fontWeight: '800',
  },

  saveArrow: {
    position: 'absolute',

    right: 7,

    width: 36,
    height: 36,

    borderRadius: 18,

    backgroundColor:
      'rgba(255,255,255,0.14)',

    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ============================================================
     BOTTOM DECORATION
     ============================================================ */

  bottomDecoration: {
    height: 72,

    paddingTop: 14,

    paddingLeft: 8,
  },

  decorationText: {
    color: '#9A6DC0',

    fontSize: 9,

    fontWeight: '800',

    letterSpacing: 2.5,
  },

  decorationSubText: {
    color: '#B49BC9',

    fontSize: 8,

    fontWeight: '700',

    letterSpacing: 2,

    marginTop: 2,
  },

  decorationLine: {
    width: 140,
    height: 1,

    backgroundColor:
      'rgba(154,109,192,0.18)',

    marginTop: 7,
  },

  /* ============================================================
     BOTTOM NAVIGATION
     ============================================================ */

  bottomNav: {
    position: 'absolute',

    left: 0,
    right: 0,
    bottom: 0,

    height: 74,

    backgroundColor:
      'rgba(255,255,255,0.94)',

    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,

    borderTopWidth: 1,

    borderColor:
      'rgba(255,255,255,0.95)',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-around',

    paddingHorizontal: 6,

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: -3,
    },

    shadowOpacity: 0.08,

    shadowRadius: 8,

    elevation: 8,
  },

  navItem: {
    width: 64,

    height: 62,

    alignItems: 'center',
    justifyContent: 'center',
  },

  navLabel: {
    color: '#756D7E',

    fontSize: 10.5,

    fontWeight: '600',

    marginTop: 4,
  },

  activeNavLabel: {
    color: '#6421B5',

    fontWeight: '800',
  },

  activeNavIcon: {
    width: 36,
    height: 36,

    borderRadius: 18,

    backgroundColor: '#6421B5',

    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.25,

    shadowRadius: 5,

    elevation: 3,
  },

  /* ============================================================
     CENTER PLUS BUTTON
     ============================================================ */

  plusButton: {
    width: 54,
    height: 54,

    borderRadius: 27,

    backgroundColor: '#6421B5',

    alignItems: 'center',
    justifyContent: 'center',

    marginTop: -26,

    borderWidth: 4,

    borderColor:
      'rgba(255,255,255,0.9)',

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.30,

    shadowRadius: 10,

    elevation: 8,
  },
});