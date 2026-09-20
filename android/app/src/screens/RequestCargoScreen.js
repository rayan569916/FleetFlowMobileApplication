import React, { useState, useEffect } from 'react';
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
  Modal,
  ImageBackground,
  StatusBar,
} from 'react-native';

import {
  useNavigation,
  useRoute,
  useIsFocused,
} from '@react-navigation/native';

import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { useTranslation } from 'react-i18next';

import { getProfileCache, setProfileCache } from '../utils/cacheUtils';

import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';

import { useAlert } from '../context/AlertContext';
import GuestGate from '../components/GuestGate';

/* ============================================================
   TEMPORARY BACKGROUND IMAGE

   Replace this later with your actual local asset:

   const REQUEST_BACKGROUND =
     require('../assets/images/cargo-request-bg.png');

   ============================================================ */

const REQUEST_BACKGROUND = require('../assets/icons/bg-new.png');

const RequestCargoScreen = () => {
  const { t } = useTranslation();
  const { showAlert } = useAlert();

  const navigation = useNavigation();
  const route = useRoute();
  const isFocused = useIsFocused();

  /* ==========================================================
     LOCATION STATE
     ========================================================== */

  const [pickupLocation, setPickupLocation] = useState({
    address: '',
    lat: null,
    lng: null,
    place_id: null,
  });

  const [dropoffLocation, setDropoffLocation] = useState({
    address: '',
    lat: null,
    lng: null,
    place_id: null,
  });

  /* ==========================================================
     FORM STATE
     ========================================================== */

  const [cargoDescription, setCargoDescription] = useState('');
  const [estimatedWeight, setEstimatedWeight] = useState('');
  const [numberOfPackages, setNumberOfPackages] = useState('1');

  const [focusedField, setFocusedField] = useState('');

  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [showLocationModal, setShowLocationModal] = useState(false);

  /* ==========================================================
     HANDLE MODAL TRIGGER
     ========================================================== */

  useEffect(() => {
    if (route.params?.triggerModal && isFocused) {
      setShowLocationModal(true);

      navigation.setParams({
        triggerModal: false,
      });
    }
  }, [route.params?.triggerModal, isFocused, navigation]);

  /* ==========================================================
     FETCH PROFILE / CACHED LOCATION
     ========================================================== */

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await AsyncStorage.getItem('token');

        // No JWT = guest
        if (!token) {
          setIsAuthenticated(false);
          setAuthChecked(true);
          setFetchingProfile(false);
          return;
        }

        // JWT exists
        setIsAuthenticated(true);
        setAuthChecked(true);
        /*
         * First use cached profile.
         */
        const cachedProfile = await getProfileCache();

        if (cachedProfile?.location) {
          setPickupLocation({
            address: cachedProfile.location.address || '',
            lat: cachedProfile.location.lat || null,
            lng: cachedProfile.location.lng || null,
            place_id: cachedProfile.location.place_id || null,
          });

          setFetchingProfile(false);

          return;
        }

        /*
         * Fallback to API.
         */

        const response = await axios.get(
          `${API_URL}/api/mobile/auth_mobile/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        /*
         * Save fresh profile into cache.
         */
        await setProfileCache(response.data);

        if (response.data.location) {
          setPickupLocation({
            address: response.data.location.address || '',
            lat: response.data.location.lat || null,
            lng: response.data.location.lng || null,
            place_id: response.data.location.place_id || null,
          });
        }
      } catch (error) {
        console.log('Error fetching profile:', error);
      } finally {
        setFetchingProfile(false);
      }
    };

    fetchProfile();
  }, []);

  /* ==========================================================
     HANDLE LOCATION RESULT FROM MAP PICKER
     ========================================================== */

  useEffect(() => {
    if (route.params?.selectedLocation && isFocused) {
      const { selectedLocation, type } = route.params;

      /*
       * Map GoogleMapView structure
       * to our internal structure.
       */
      const mappedLocation = {
        address: selectedLocation.address || '',

        lat: selectedLocation.latitude || selectedLocation.lat,

        lng: selectedLocation.longitude || selectedLocation.lng,

        place_id: selectedLocation.placeId || selectedLocation.place_id,
      };

      if (type === 'pickup') {
        setPickupLocation(mappedLocation);

        setShowLocationModal(false);
      } else if (type === 'dropoff') {
        setDropoffLocation(mappedLocation);

        setShowLocationModal(false);
      }

      /*
       * Clear navigation params.
       */
      navigation.setParams({
        selectedLocation: null,
        type: null,
      });
    }
  }, [route.params?.selectedLocation, isFocused, navigation]);

  /* ==========================================================
     SUBMIT REQUEST
     ========================================================== */

  const handleSubmit = async () => {
    if (
      !pickupLocation.address ||
      !dropoffLocation.address ||
      !cargoDescription
    ) {
      showAlert({
        title: t('requestCargo.alerts.incompleteTitle'),
        message: t('requestCargo.alerts.incompleteMessage'),
        type: 'warning',
      });

      return;
    }

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');

      await axios.post(
        `${API_URL}/api/mobile/requests/`,
        {
          pickup_address: pickupLocation.address,

          pickup_lat: pickupLocation.lat,

          pickup_lng: pickupLocation.lng,

          pickup_place_id: pickupLocation.place_id,

          dropoff_address: dropoffLocation.address,

          dropoff_lat: dropoffLocation.lat,

          dropoff_lng: dropoffLocation.lng,

          dropoff_place_id: dropoffLocation.place_id,

          cargo_description: cargoDescription,

          estimated_weight: estimatedWeight
            ? parseFloat(estimatedWeight)
            : null,

          number_of_packages: parseInt(numberOfPackages) || 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      /* ======================================================
         RESET FORM
         ====================================================== */

      setCargoDescription('');
      setEstimatedWeight('');
      setNumberOfPackages('1');

      setPickupLocation({
        address: '',
        lat: null,
        lng: null,
        place_id: null,
      });

      setDropoffLocation({
        address: '',
        lat: null,
        lng: null,
        place_id: null,
      });

      /* ======================================================
         SUCCESS
         ====================================================== */

      showAlert({
        title: t('requestCargo.alerts.sentTitle'),

        message: t('requestCargo.alerts.sentMessage'),

        type: 'success',

        onConfirm: () =>
          navigation.navigate('HomeTabs', {
            screen: 'MyRequests',
          }),
      });
    } catch (error) {
      console.log('Request creation error:', error);

      showAlert({
        title: t('requestCargo.alerts.failedTitle'),

        message:
          error.response?.data?.message ||
          t('requestCargo.alerts.failedMessage'),

        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================================
     RENDER
     ========================================================== */
  /* ==========================================================
   AUTH CHECK
========================================================== */

  if (!authChecked) {
    return (
      <View style={styles.container}>
        <ImageBackground
          source={REQUEST_BACKGROUND}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.backgroundOverlay} />

          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        </ImageBackground>
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <GuestGate message={t('profile.guestGateMessage')}>
        <View style={{ flex: 1 }} />
      </GuestGate>
    );
  }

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
        source={REQUEST_BACKGROUND}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.backgroundOverlay} />

        {/* ====================================================
            HEADER
        ==================================================== */}

        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            activeOpacity={0.8}
          >
            <Icon name="arrow-back" size={22} color="#4D1290" />
          </TouchableOpacity>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>
              {t('requestCargo.headerTitle')}
            </Text>

            <Text style={styles.headerSubtitle}>
              {t('requestCargo.headerSubtitle')}
            </Text>
          </View>

          <Icon
            name="airplane"
            size={26}
            color="rgba(255,255,255,0.82)"
            style={styles.headerPlane}
          />
        </View>

        {/* ====================================================
            CONTENT
        ==================================================== */}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* =================================================
                MAIN FORM CARD
            ================================================== */}

            <View style={styles.card}>
              {/* ===============================================
                  SHIPMENT DETAILS
              ================================================ */}

              <View style={styles.formHero}>
                <View style={styles.formHeroIcon}>
                  <Icon name="cube-outline" size={24} color="#6421B5" />
                </View>

                <View style={styles.formHeroTextWrap}>
                  <Text style={styles.formHeroTitle}>
                    {t('requestCargo.shipmentDetails')}
                  </Text>

                  <Text style={styles.formHeroSubtitle}>
                    {t('requestCargo.shipmentDetailsSubtitle')}
                  </Text>

                  <Text style={styles.formHeroSubText}>
                    {t('requestCargo.shipmentDetailsSubtext')}
                  </Text>
                </View>
              </View>

              {/* =================================================
                  ROUTE
              ================================================== */}

              <View style={styles.inputGroup}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionAccent} />

                  <Text style={styles.sectionTitle}>
                    {t('requestCargo.route')}
                  </Text>

                  <Text style={styles.required}>*</Text>
                </View>

                {/* PICKUP */}

                <TouchableOpacity
                  style={[
                    styles.mapSelectorCard,

                    pickupLocation.address && styles.mapSelectorCardSelected,
                  ]}
                  activeOpacity={0.88}
                  onPress={() =>
                    navigation.navigate('MapPicker', {
                      returnTo: 'RequestCargo',
                      type: 'pickup',
                    })
                  }
                >
                  <View style={styles.mapSelectorIconWrap}>
                    <Icon name="location" size={20} color="#6421B5" />
                  </View>

                  <View style={styles.mapSelectorTextWrap}>
                    <Text style={styles.mapSelectorTitle}>
                      {t('requestCargo.pickupLocation')}
                    </Text>

                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[
                        styles.mapSelectorValue,

                        !pickupLocation.address &&
                          styles.mapSelectorPlaceholder,
                      ]}
                    >
                      {pickupLocation.address ||
                        t('requestCargo.selectPickupFromMap')}
                    </Text>
                  </View>

                  <Icon name="chevron-forward" size={20} color="#71677E" />
                </TouchableOpacity>

                {/* DROPOFF */}

                <TouchableOpacity
                  style={[
                    styles.mapSelectorCard,

                    dropoffLocation.address && styles.mapSelectorCardSelected,
                  ]}
                  activeOpacity={0.88}
                  onPress={() =>
                    navigation.navigate('MapPicker', {
                      returnTo: 'RequestCargo',
                      type: 'dropoff',
                    })
                  }
                >
                  <View style={styles.mapSelectorIconWrap}>
                    <Icon name="navigate" size={20} color="#6421B5" />
                  </View>

                  <View style={styles.mapSelectorTextWrap}>
                    <Text style={styles.mapSelectorTitle}>
                      {t('requestCargo.dropoffLocation')}
                    </Text>

                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[
                        styles.mapSelectorValue,

                        !dropoffLocation.address &&
                          styles.mapSelectorPlaceholder,
                      ]}
                    >
                      {dropoffLocation.address ||
                        t('requestCargo.selectDropoffFromMap')}
                    </Text>
                  </View>

                  <Icon name="chevron-forward" size={20} color="#71677E" />
                </TouchableOpacity>
              </View>

              {/* =================================================
                  CARGO DETAILS
              ================================================== */}

              <View style={styles.inputGroup}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionAccent} />

                  <Text style={styles.sectionTitle}>
                    {t('requestCargo.cargoDetails')}
                  </Text>

                  <Text style={styles.required}>*</Text>
                </View>

                {/* DESCRIPTION */}

                <View
                  style={[
                    styles.descriptionCard,

                    focusedField === 'cargo' && styles.descriptionCardFocused,
                  ]}
                >
                  <View style={styles.descriptionIcon}>
                    <Icon
                      name="document-text-outline"
                      size={20}
                      color="#6421B5"
                    />
                  </View>

                  <TextInput
                    style={styles.descriptionInput}
                    value={cargoDescription}
                    onFocus={() => setFocusedField('cargo')}
                    onBlur={() => setFocusedField('')}
                    onChangeText={setCargoDescription}
                    placeholder={t('requestCargo.cargoDescriptionPlaceholder')}
                    placeholderTextColor="#A9A0B8"
                    multiline
                    textAlignVertical="top"
                    maxLength={500}
                  />

                  <Text style={styles.characterCount}>
                    {cargoDescription.length}
                    /500
                  </Text>
                </View>

                {/* WEIGHT + PACKAGES */}

                <View style={styles.row}>
                  {/* WEIGHT */}

                  <View style={styles.halfInputGroup}>
                    <View
                      style={[
                        styles.smallInputCard,

                        focusedField === 'weight' &&
                          styles.smallInputCardFocused,
                      ]}
                    >
                      <View style={styles.smallInputIcon}>
                        <Icon
                          name="bag-handle-outline"
                          size={18}
                          color="#6421B5"
                        />
                      </View>

                      <View style={styles.smallInputContent}>
                        <Text style={styles.smallInputTitle}>
                          {t('requestCargo.weight')}
                        </Text>

                        <TextInput
                          style={styles.smallInput}
                          value={estimatedWeight}
                          onFocus={() => setFocusedField('weight')}
                          onBlur={() => setFocusedField('')}
                          onChangeText={setEstimatedWeight}
                          placeholder={t('requestCargo.weightPlaceholder')}
                          placeholderTextColor="#A9A0B8"
                          keyboardType="numeric"
                        />
                      </View>

                      <Text style={styles.unitText}>
                        {t('requestCargo.weightUnit')}
                      </Text>
                    </View>
                  </View>

                  {/* PACKAGES */}

                  <View style={styles.halfInputGroup}>
                    <View
                      style={[
                        styles.packageCard,

                        focusedField === 'packages' &&
                          styles.smallInputCardFocused,
                      ]}
                    >
                      <View style={styles.smallInputIcon}>
                        <Icon name="cube-outline" size={18} color="#6421B5" />
                      </View>

                      <View style={styles.packageContent}>
                        <Text style={styles.smallInputTitle}>
                          {t('requestCargo.packages')}
                        </Text>

                        <Text style={styles.packageSubTitle}>
                          {t('requestCargo.numberOfPackages')}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={styles.packageControl}
                        activeOpacity={0.7}
                        onPress={() =>
                          setNumberOfPackages(
                            String(
                              Math.max(
                                1,
                                parseInt(numberOfPackages || '1') - 1,
                              ),
                            ),
                          )
                        }
                      >
                        <Text style={styles.packageMinus}>−</Text>
                      </TouchableOpacity>

                      <Text style={styles.packageNumber}>
                        {numberOfPackages}
                      </Text>

                      <TouchableOpacity
                        style={[styles.packageControl, styles.packagePlus]}
                        activeOpacity={0.7}
                        onPress={() =>
                          setNumberOfPackages(
                            String(parseInt(numberOfPackages || '1') + 1),
                          )
                        }
                      >
                        <Text style={styles.packagePlusText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>

              {/* =================================================
                  SUBMIT BUTTON
              ================================================== */}

              <TouchableOpacity
                style={[
                  styles.submitButton,

                  loading && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.88}
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <>
                    <Text style={styles.submitButtonText}>
                      {t('requestCargo.submitRequest')}
                    </Text>

                    <Icon
                      name="arrow-forward"
                      size={19}
                      color={COLORS.white}
                      style={styles.submitArrow}
                    />

                    {/* Yellow curved decoration */}
                    <View style={styles.submitYellowEnd} />
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Space above bottom navigation */}
            <View style={styles.bottomSpacer} />
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>

      {/* ========================================================
          BOTTOM NAVIGATION
      ======================================================== */}

      <View style={styles.bottomNav}>
        {/* HOME */}

        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('HomeTabs', {
              screen: 'Home',
            })
          }
        >
          <Icon name="home-outline" size={23} color="#716A7C" />

          <Text style={styles.navLabel}>{t('requestCargo.nav.home')}</Text>
        </TouchableOpacity>

        {/* ENQUIRIES */}

        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('HomeTabs', {
              screen: 'MyRequests',
            })
          }
        >
          <Icon name="document-text-outline" size={22} color="#716A7C" />

          <Text style={styles.navLabel}>{t('requestCargo.nav.enquiries')}</Text>
        </TouchableOpacity>

        {/* CENTER PLUS */}

        <TouchableOpacity
          style={styles.plusButton}
          activeOpacity={0.85}
          onPress={() => {}}
        >
          <Icon name="add" size={32} color={COLORS.white} />
        </TouchableOpacity>

        {/* TRACK */}

        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Track')}
        >
          <Icon name="navigate-outline" size={23} color="#716A7C" />

          <Text style={styles.navLabel}>{t('requestCargo.nav.track')}</Text>
        </TouchableOpacity>

        {/* PROFILE */}

        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Profile')}
        >
          <Icon name="person-outline" size={23} color="#716A7C" />

          <Text style={styles.navLabel}>{t('requestCargo.nav.profile')}</Text>
        </TouchableOpacity>
      </View>

      {/* ========================================================
          LOCATION CONFIRMATION MODAL
      ======================================================== */}

      <Modal
        visible={showLocationModal && !fetchingProfile}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalDismissArea}
            activeOpacity={1}
            onPress={() => setShowLocationModal(false)}
          />

          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderIcon}>
                <Icon name="location" size={30} color={COLORS.white} />
              </View>

              <Text style={styles.modalTitle}>
                {t('requestCargo.modal.confirmPickup')}
              </Text>

              <Text style={styles.modalDescription}>
                {t('requestCargo.modal.description')}
              </Text>
            </View>

            <View style={styles.currentLocationCard}>
              <View style={styles.locationIconWrapper}>
                <Icon name="pin" size={20} color={COLORS.white} />
              </View>

              <View style={styles.locationInfo}>
                <Text style={styles.locationLabelSmall}>
                  {t('requestCargo.modal.pickupAddress')}
                </Text>

                <Text style={styles.currentLocationText} numberOfLines={2}>
                  {pickupLocation.address ||
                    t('requestCargo.modal.loadingSavedAddress')}
                </Text>
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => {
                  setShowLocationModal(false);

                  navigation.navigate('MapPicker', {
                    returnTo: 'RequestCargo',
                    type: 'pickup',
                  });
                }}
              >
                <Text style={styles.secondaryButtonText}>
                  {t('requestCargo.modal.changeLocation')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setShowLocationModal(false)}
              >
                <Text style={styles.primaryButtonText}>
                  {t('requestCargo.modal.confirmAndContinue')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================================
          PROFILE FETCH LOADING
      ======================================================== */}

      {fetchingProfile && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />

          <Text style={styles.loadingText}>
            {t('requestCargo.loadingLocation')}
          </Text>
        </View>
      )}
    </View>
  );
};

export default RequestCargoScreen;

/* ==============================================================
   STYLES — scaled up to standard mobile UI proportions
   (roughly 1.5x the original values across the board)
   ============================================================== */

const styles = StyleSheet.create({
  /* ============================================================
     SCREEN
     ============================================================ */

  container: {
    flex: 1,
    backgroundColor: '#F4EFFA',
  },

  background: {
    flex: 1,
    width: '100%',
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor: 'rgba(245, 241, 252, 0.64)',
  },

  keyboardContainer: {
    flex: 1,
  },

  /* ============================================================
     HEADER
     ============================================================ */

  header: {
    height: 100,

    paddingTop: Platform.OS === 'android' ? 34 : 52,

    paddingHorizontal: 20,

    flexDirection: 'row',

    alignItems: 'center',

    position: 'relative',
  },

  backButton: {
    width: 40,
    height: 40,

    borderRadius: 20,

    backgroundColor: 'rgba(255,255,255,0.64)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.88)',

    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.08,

    shadowRadius: 5,

    elevation: 2,
  },

  headerTextWrap: {
    marginLeft: 13,
  },

  headerTitle: {
    color: '#2F145F',

    fontSize: 15,

    fontWeight: '800',
  },

  headerSubtitle: {
    color: '#91879F',

    fontSize: 11.5,

    marginTop: 2,
  },

  headerPlane: {
    position: 'absolute',

    right: 22,

    top: 26,

    transform: [
      {
        rotate: '-15deg',
      },
    ],
  },

  /* ============================================================
     SCROLL
     ============================================================ */

  scrollContent: {
    paddingHorizontal: 16,

    paddingBottom: 110,
  },

  /* ============================================================
     MAIN CARD
     ============================================================ */

  card: {
    width: '100%',

    borderRadius: 24,

    backgroundColor: 'rgba(255,255,255,0.84)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.94)',

    paddingHorizontal: 16,

    paddingTop: 14,

    paddingBottom: 16,

    shadowColor: '#70439A',

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.14,

    shadowRadius: 14,

    elevation: 5,
  },

  /* ============================================================
     SHIPMENT DETAILS
     ============================================================ */

  formHero: {
    minHeight: 72,

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: 'rgba(245,241,252,0.86)',

    borderRadius: 16,

    paddingHorizontal: 13,

    paddingVertical: 11,

    marginBottom: 18,

    borderWidth: 1,

    borderColor: 'rgba(108,52,131,0.06)',
  },

  formHeroIcon: {
    width: 48,
    height: 48,

    borderRadius: 14,

    backgroundColor: '#FFF0A8',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 13,

    borderWidth: 1,

    borderColor: 'rgba(242,210,27,0.55)',

    shadowColor: '#F2D21B',

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.1,

    shadowRadius: 4,

    elevation: 2,
  },

  formHeroTextWrap: {
    flex: 1,
  },

  formHeroTitle: {
    color: '#32105F',

    fontSize: 16,

    fontWeight: '800',
  },

  formHeroSubtitle: {
    color: '#81778D',

    fontSize: 11,

    marginTop: 3,
  },

  formHeroSubText: {
    color: '#81778D',

    fontSize: 11,

    marginTop: 1,
  },

  /* ============================================================
     SECTION TITLES
     ============================================================ */

  inputGroup: {
    marginBottom: 16,
  },

  sectionTitleRow: {
    height: 28,

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 8,
  },

  sectionAccent: {
    width: 4,
    height: 20,

    borderRadius: 2,

    backgroundColor: '#6421B5',

    marginRight: 9,
  },

  sectionTitle: {
    color: '#4D1290',

    fontSize: 14,

    fontWeight: '800',
  },

  required: {
    color: '#E91E63',

    fontSize: 14,

    fontWeight: '900',

    marginLeft: 3,
  },

  /* ============================================================
     PICKUP / DROPOFF
     ============================================================ */

  mapSelectorCard: {
    height: 66,

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: 'rgba(247,244,252,0.86)',

    borderRadius: 14,

    borderWidth: 1,

    borderColor: 'rgba(108,52,131,0.08)',

    paddingHorizontal: 11,

    marginBottom: 9,
  },

  mapSelectorCardSelected: {
    backgroundColor: 'rgba(242,210,27,0.09)',

    borderColor: 'rgba(108,52,131,0.15)',
  },

  mapSelectorIconWrap: {
    width: 44,
    height: 44,

    borderRadius: 14,

    backgroundColor: 'rgba(108,52,131,0.09)',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 12,
  },

  mapSelectorTextWrap: {
    flex: 1,

    minWidth: 0,

    marginRight: 8,
  },

  mapSelectorTitle: {
    color: '#35205B',

    fontSize: 13,

    fontWeight: '800',

    marginBottom: 3,
  },

  mapSelectorValue: {
    color: '#81778D',

    fontSize: 11.5,

    fontWeight: '500',
  },

  mapSelectorPlaceholder: {
    color: '#A9A0B8',
  },

  /* ============================================================
     DESCRIPTION
     ============================================================ */

  descriptionCard: {
    height: 112,

    borderRadius: 14,

    backgroundColor: 'rgba(246,243,252,0.84)',

    borderWidth: 1,

    borderColor: 'rgba(108,52,131,0.07)',

    padding: 12,

    position: 'relative',
  },

  descriptionCardFocused: {
    borderColor: 'rgba(100,33,181,0.30)',

    backgroundColor: 'rgba(255,255,255,0.92)',
  },

  descriptionIcon: {
    position: 'absolute',

    left: 12,

    top: 12,

    width: 38,
    height: 38,

    borderRadius: 12,

    backgroundColor: 'rgba(108,52,131,0.08)',

    alignItems: 'center',
    justifyContent: 'center',
  },

  descriptionInput: {
    flex: 1,

    color: '#352A43',

    fontSize: 13,

    paddingLeft: 48,

    paddingTop: 3,

    paddingRight: 6,

    paddingBottom: 20,
  },

  characterCount: {
    position: 'absolute',

    right: 10,

    bottom: 8,

    color: '#9D94A9',

    fontSize: 10,
  },

  /* ============================================================
     WEIGHT + PACKAGES
     ============================================================ */

  row: {
    flexDirection: 'row',

    justifyContent: 'space-between',

    gap: 9,

    marginTop: 10,
  },

  halfInputGroup: {
    flex: 1,
  },

  smallInputCard: {
    height: 68,

    borderRadius: 14,

    backgroundColor: 'rgba(246,243,252,0.84)',

    borderWidth: 1,

    borderColor: 'rgba(108,52,131,0.07)',

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 9,
  },

  smallInputCardFocused: {
    borderColor: 'rgba(100,33,181,0.30)',

    backgroundColor: 'rgba(255,255,255,0.92)',
  },

  smallInputIcon: {
    width: 37,
    height: 37,

    borderRadius: 11,

    backgroundColor: 'rgba(108,52,131,0.08)',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 8,
  },

  smallInputContent: {
    flex: 1,

    minWidth: 0,
  },

  smallInputTitle: {
    color: '#3D2762',

    fontSize: 12,

    fontWeight: '800',
  },

  smallInput: {
    height: 26,

    color: '#655B70',

    fontSize: 11,

    padding: 0,

    marginTop: 1,
  },

  unitText: {
    color: '#5F566B',

    fontSize: 11,

    paddingLeft: 6,

    borderLeftWidth: 1,

    borderLeftColor: 'rgba(80,60,100,0.12)',

    height: 34,

    textAlignVertical: 'center',
  },

  /* ============================================================
     PACKAGES
     ============================================================ */

  packageCard: {
    height: 68,

    borderRadius: 14,

    backgroundColor: 'rgba(246,243,252,0.84)',

    borderWidth: 1,

    borderColor: 'rgba(108,52,131,0.07)',

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 9,
  },

  packageContent: {
    flex: 1,

    minWidth: 0,
  },

  packageSubTitle: {
    color: '#9A91A5',

    fontSize: 9.5,

    marginTop: 2,
  },

  packageControl: {
    width: 27,
    height: 27,

    borderRadius: 13.5,

    backgroundColor: 'rgba(108,52,131,0.07)',

    alignItems: 'center',
    justifyContent: 'center',
  },

  packageMinus: {
    color: '#8D8499',

    fontSize: 17,

    lineHeight: 20,
  },

  packagePlus: {
    backgroundColor: 'rgba(108,52,131,0.12)',
  },

  packagePlusText: {
    color: '#6421B5',

    fontSize: 18,

    fontWeight: '700',

    lineHeight: 20,
  },

  packageNumber: {
    color: '#4A3A59',

    fontSize: 12.5,

    fontWeight: '800',

    minWidth: 27,

    textAlign: 'center',
  },

  /* ============================================================
     SUBMIT BUTTON
     ============================================================ */

  submitButton: {
    height: 50,

    borderRadius: 14,

    backgroundColor: '#6421B5',

    alignItems: 'center',

    justifyContent: 'center',

    flexDirection: 'row',

    marginTop: 4,

    overflow: 'hidden',

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: 5,
    },

    shadowOpacity: 0.28,

    shadowRadius: 8,

    elevation: 4,
  },

  submitButtonDisabled: {
    opacity: 0.72,
  },

  submitButtonText: {
    color: COLORS.white,

    fontSize: 14.5,

    fontWeight: '800',

    zIndex: 2,
  },

  submitArrow: {
    marginLeft: 8,

    zIndex: 2,
  },

  submitYellowEnd: {
    position: 'absolute',

    right: -3,

    bottom: -22,

    width: 40,

    height: 68,

    backgroundColor: '#F2D21B',

    borderTopLeftRadius: 34,

    transform: [
      {
        rotate: '12deg',
      },
    ],
  },

  /* ============================================================
     BOTTOM SPACE
     ============================================================ */

  bottomSpacer: {
    height: 70,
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

    backgroundColor: 'rgba(255,255,255,0.96)',

    borderTopLeftRadius: 24,

    borderTopRightRadius: 24,

    borderTopWidth: 1,

    borderColor: 'rgba(255,255,255,0.95)',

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
    color: '#716A7C',

    fontSize: 10.5,

    fontWeight: '600',

    marginTop: 4,
  },

  plusButton: {
    width: 54,

    height: 54,

    borderRadius: 27,

    backgroundColor: '#6421B5',

    alignItems: 'center',

    justifyContent: 'center',

    marginTop: -26,

    borderWidth: 4,

    borderColor: 'rgba(255,255,255,0.90)',

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.3,

    shadowRadius: 10,

    elevation: 8,
  },

  /* ============================================================
     LOCATION MODAL
     ============================================================ */

  modalOverlay: {
    flex: 1,

    backgroundColor: 'rgba(15,23,42,0.50)',

    justifyContent: 'flex-end',
  },

  modalDismissArea: {
    flex: 1,
  },

  modalContent: {
    backgroundColor: COLORS.secondary2,

    borderTopLeftRadius: RADIUS.xl,

    borderTopRightRadius: RADIUS.xl,

    padding: 20,

    paddingTop: 12,

    ...SHADOW.glow,
  },

  modalHandle: {
    width: 40,

    height: 5,

    backgroundColor: 'rgba(255,255,255,0.35)',

    borderRadius: 2.5,

    alignSelf: 'center',

    marginBottom: 20,
  },

  modalHeader: {
    alignItems: 'center',

    marginBottom: 25,
  },

  modalHeaderIcon: {
    width: 70,

    height: 70,

    borderRadius: 35,

    backgroundColor: 'rgba(255,255,255,0.18)',

    justifyContent: 'center',

    alignItems: 'center',

    marginBottom: 15,
  },

  modalTitle: {
    fontSize: 22,

    fontWeight: 'bold',

    color: COLORS.white,

    marginBottom: 8,
  },

  modalDescription: {
    fontSize: 14,

    color: 'rgba(255,255,255,0.82)',

    textAlign: 'center',

    lineHeight: 20,

    paddingHorizontal: 15,
  },

  currentLocationCard: {
    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: 'rgba(255,255,255,0.12)',

    padding: 16,

    borderRadius: RADIUS.md,

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.26)',

    marginBottom: 24,
  },

  locationIconWrapper: {
    width: 40,

    height: 40,

    borderRadius: 20,

    backgroundColor: 'rgba(255,255,255,0.18)',

    justifyContent: 'center',

    alignItems: 'center',

    marginRight: 12,

    ...SHADOW.soft,
  },

  locationInfo: {
    flex: 1,
  },

  locationLabelSmall: {
    fontSize: 10,

    color: 'rgba(255,255,255,0.75)',

    textTransform: 'uppercase',

    fontWeight: 'bold',

    marginBottom: 2,
  },

  currentLocationText: {
    fontSize: 14,

    color: COLORS.white,

    fontWeight: '600',

    lineHeight: 20,
  },

  modalFooter: {
    flexDirection: 'row',

    gap: 12,

    paddingBottom: 10,
  },

  primaryButton: {
    flex: 1.2,

    backgroundColor: COLORS.white,

    height: 54,

    borderRadius: RADIUS.md,

    justifyContent: 'center',

    alignItems: 'center',

    ...SHADOW.base,
  },

  primaryButtonText: {
    color: COLORS.secondary2,

    fontWeight: 'bold',

    fontSize: 15,
  },

  secondaryButton: {
    flex: 1,

    backgroundColor: 'rgba(255,255,255,0.12)',

    height: 54,

    borderRadius: RADIUS.md,

    justifyContent: 'center',

    alignItems: 'center',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.45)',
  },

  secondaryButtonText: {
    color: COLORS.white,

    fontWeight: 'bold',

    fontSize: 15,
  },

  /* ============================================================
     LOADING OVERLAY
     ============================================================ */

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor: 'rgba(255,255,255,0.90)',

    justifyContent: 'center',

    alignItems: 'center',

    zIndex: 1000,
  },

  loadingText: {
    marginTop: 15,

    fontSize: 16,

    color: COLORS.text,

    fontWeight: '600',
  },
});
