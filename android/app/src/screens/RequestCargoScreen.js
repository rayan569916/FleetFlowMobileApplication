import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  useIsFocused,
  useFocusEffect,
} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { useAlert } from '../context/AlertContext';
// import { openWhatsAppChat } from '../services/WhatsAppServices';

const RequestCargoScreen = () => {
  const { showAlert } = useAlert();
  const navigation = useNavigation();
  const route = useRoute();
  const isFocused = useIsFocused();

  // State for location objects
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

  const [cargoDescription, setCargoDescription] = useState('');
  const [estimatedWeight, setEstimatedWeight] = useState('');
  const [numberOfPackages, setNumberOfPackages] = useState('1');
  const [focusedField, setFocusedField] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);
  const [showLocationModal, setShowLocationModal] = useState(false);

  // Handle modal trigger from navigation params
  useEffect(() => {
    if (route.params?.triggerModal && isFocused) {
      setShowLocationModal(true);
      // Clear parameter so it doesn't trigger again on focus
      navigation.setParams({ triggerModal: false });
    }
  }, [route.params?.triggerModal, isFocused]);

  // Fetch customer profile on mount to get default location
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const response = await axios.get(
          `${API_URL}/api/mobile/auth_mobile/profile`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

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

  // Handle location update from Map Picker
  useEffect(() => {
    if (route.params?.selectedLocation && isFocused) {
      const { selectedLocation, type } = route.params;

      // Map keys from GoogleMapView (latitude/longitude/placeId) to our state (lat/lng/place_id)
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
        setShowLocationModal(false); // Dismiss modal if it was somehow still open
      }

      // Clear params to prevent re-trigger
      navigation.setParams({ selectedLocation: null, type: null });
    }
  }, [route.params?.selectedLocation, isFocused]);

  const handleSubmit = async () => {
    if (
      !pickupLocation.address ||
      !dropoffLocation.address ||
      !cargoDescription
    ) {
      showAlert({
        title: 'Form Incomplete',
        message: 'Pickup, Dropoff, and Description are required',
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
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // ✅ RESET ALL STATES HERE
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

      // Optional: show location modal again
      // setShowLocationModal(true);

      showAlert({
        title: 'Request Sent',
        message: 'Your transportation request has been submitted successfully.',
        type: 'success',
        onConfirm: () =>
          navigation.navigate('HomeTabs', { screen: 'MyRequests' }),
      });
      // openWhatsAppChat(
      //   `Hello, I would like to request a cargo transportation service. My pickup location is ${pickupLocation.address} and my dropoff location is ${dropoffLocation.address}. My cargo description is ${cargoDescription}.`,
      // );
    } catch (error) {
      console.log('Request creation error:', error);
      showAlert({
        title: 'Submission Failed',
        message: error.response?.data?.message || 'Failed to submit request',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Cargo Request</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.formHero}>
            <View style={styles.formHeroIcon}>
              <Icon name="cube-outline" size={20} color={COLORS.secondary} />
            </View>
            <View style={styles.formHeroTextWrap}>
              <Text style={styles.formHeroTitle}>Shipment Details</Text>
              <Text style={styles.formHeroSubtitle}>
                Add pickup, destination, and cargo information.
              </Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Route *</Text>

            <TouchableOpacity
              style={[
                styles.mapSelectorCard,
                pickupLocation.address && styles.mapSelectorCardSelected,
              ]}
              activeOpacity={0.9}
              onPress={() =>
                navigation.navigate('MapPicker', {
                  returnTo: 'RequestCargo',
                  type: 'pickup',
                })
              }
            >
              <View style={styles.mapSelectorIconWrap}>
                <Icon name="location-outline" size={18} color={COLORS.primary} />
              </View>
              <View style={styles.mapSelectorTextWrap}>
                <Text style={styles.mapSelectorTitle}>Pickup Location</Text>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.mapSelectorValue,
                    !pickupLocation.address && styles.mapSelectorPlaceholder,
                  ]}
                >
                  {pickupLocation.address || 'Select pickup from map'}
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.mapSelectorCard,
                dropoffLocation.address && styles.mapSelectorCardSelected,
              ]}
              activeOpacity={0.9}
              onPress={() =>
                navigation.navigate('MapPicker', {
                  returnTo: 'RequestCargo',
                  type: 'dropoff',
                })
              }
            >
              <View style={styles.mapSelectorIconWrap}>
                <Icon name="navigate-outline" size={18} color={COLORS.primary} />
              </View>
              <View style={styles.mapSelectorTextWrap}>
                <Text style={styles.mapSelectorTitle}>Dropoff Location</Text>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.mapSelectorValue,
                    !dropoffLocation.address && styles.mapSelectorPlaceholder,
                  ]}
                >
                  {dropoffLocation.address || 'Select dropoff from map'}
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cargo *</Text>
            <View
              style={[
                styles.inputWrapper,
                styles.textAreaWrapper,
                focusedField === 'cargo' && styles.inputWrapperFocused,
              ]}
            >
              <Text
                style={[
                  styles.floatingLabel,
                  (focusedField === 'cargo' || cargoDescription) &&
                    styles.floatingLabelActive,
                ]}
              >
                Cargo Description *
              </Text>
              <View style={[styles.inputIconBadge, styles.textAreaIconBadge]}>
                <Icon
                  name="document-text-outline"
                  size={18}
                  color={COLORS.primary}
                />
              </View>
              <TextInput
                style={[styles.input, styles.textAreaInput]}
                value={cargoDescription}
                onFocus={() => setFocusedField('cargo')}
                onBlur={() => setFocusedField('')}
                onChangeText={setCargoDescription}
                // placeholder={
                //   focusedField === 'cargo' || cargoDescription
                //     ? ''
                //     : 'Describe what needs to be transported...'
                // }
                placeholderTextColor={COLORS.textMuted}
                multiline
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfInputGroup}>
              <Text style={styles.label}>Weight</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'weight' && styles.inputWrapperFocused,
                ]}
              >
                <Text
                  style={[
                    styles.floatingLabel,
                    styles.floatingLabelNoIcon,
                    (focusedField === 'weight' || estimatedWeight) &&
                      styles.floatingLabelActive,
                  ]}
                >
                  Weight
                </Text>
                <TextInput
                  style={[styles.input, styles.inputNoIcon]}
                  value={estimatedWeight}
                  onFocus={() => setFocusedField('weight')}
                  onBlur={() => setFocusedField('')}
                  onChangeText={setEstimatedWeight}
                  // placeholder={
                  //   focusedField === 'weight' || estimatedWeight ? '' : 'e.g. 50'
                  // }
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                />
              </View>
            </View>
            <View style={styles.halfInputGroup}>
              <Text style={styles.label}>Packages</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'packages' && styles.inputWrapperFocused,
                ]}
              >
                <Text
                  style={[
                    styles.floatingLabel,
                    styles.floatingLabelNoIcon,
                    (focusedField === 'packages' || numberOfPackages) &&
                      styles.floatingLabelActive,
                  ]}
                >
                  Number of Packages
                </Text>
                <TextInput
                  style={[styles.input, styles.inputNoIcon]}
                  value={numberOfPackages}
                  onFocus={() => setFocusedField('packages')}
                  onBlur={() => setFocusedField('')}
                  onChangeText={setNumberOfPackages}
                  // placeholder={
                  //   focusedField === 'packages' || numberOfPackages ? '' : '1'
                  // }
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.submitButtonText}>Submit Request</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>{' '}
      {/* Initial Location Confirmation Modal */}
      <Modal
        visible={showLocationModal && !fetchingProfile}
        transparent={true}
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
                <Icon name="location" size={32} color={COLORS.white} />
              </View>
              <Text style={styles.modalTitle}>Confirm Pickup</Text>
              <Text style={styles.modalDescription}>
                We'll use your default location for pickup. You can change it if
                needed.
              </Text>
            </View>

            <View style={styles.currentLocationCard}>
              <View style={styles.locationIconWrapper}>
                <Icon name="pin" size={20} color={COLORS.white} />
              </View>
              <View style={styles.locationInfo}>
                <Text style={styles.locationLabelSmall}>Pickup Address</Text>
                <Text style={styles.currentLocationText} numberOfLines={2}>
                  {pickupLocation.address || 'Loading saved address...'}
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
                <Text style={styles.secondaryButtonText}>Change Location</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setShowLocationModal(false)}
              >
                <Text style={styles.primaryButtonText}>Confirm & Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Loading Overlay for Profile Fetching */}
      {fetchingProfile && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your location...</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

export default RequestCargoScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  
  backButton: { marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.white },
  scrollContent: { padding: 18, paddingBottom: 28 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
    ...SHADOW.soft,
  },
  formHero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.accent2 + '66',
  },
  formHeroIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.accent2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.accent + '88',
    ...SHADOW.soft,
  },
  formHeroTextWrap: {
    flex: 1,
  },
  formHeroTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  formHeroSubtitle: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  inputGroup: { marginBottom: 20 },
  halfInputGroup: { flex: 1},
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  mapSelectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.08)',
    padding: 12,
    marginTop: 10,
  },
  mapSelectorCardSelected: {
    borderColor: COLORS.accent + '99',
    backgroundColor: COLORS.accent2 + '26',
  },
  mapSelectorIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.accent + '66',
  },
  mapSelectorTextWrap: {
    flex: 1,
    marginRight: 10,
  },
  mapSelectorTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  mapSelectorValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '500',
    lineHeight: 18,
  },
  mapSelectorPlaceholder: {
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  changeLinkPill: {
    backgroundColor: COLORS.primary + '14',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  changeLink: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    paddingTop: 18,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.08)',
    minHeight: 56,
  },
  inputWrapperFocused: {
    borderColor: COLORS.secondary2 + '99',
    backgroundColor: COLORS.white,
  },
  floatingLabel: {
    position: 'absolute',
    left: 54,
    top: 19,
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  floatingLabelNoIcon: {
    left: 12,
  },
  floatingLabelActive: {
    top: 7,
    fontSize: 10,
    color: COLORS.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    fontWeight: '700',
  },
  inputIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '55',
  },
  input: {
    flex: 1,
    color: COLORS.text,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '500',
    paddingTop: 4,
    paddingBottom: 2,
  },
  inputNoIcon: {
    marginLeft: 0,
  },
  textAreaWrapper: {
    alignItems: 'flex-start',
    minHeight: 110,
    paddingTop: 24,
  },
  textAreaIconBadge: {
    marginTop: 2,
  },
  textAreaInput: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: 2,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  submitButton: {
    backgroundColor: COLORS.secondary,
    height: 58,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    borderWidth: 1,
    borderColor: COLORS.accent2 + '66',
    shadowColor: COLORS.secondary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  submitButtonText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.2,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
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

  // Loading Overlay
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.9)',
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
