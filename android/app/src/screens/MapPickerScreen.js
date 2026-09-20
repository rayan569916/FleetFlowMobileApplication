import React, { useState } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Text,
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import GoogleMapView from '../components/GoogleMapView';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { useTranslation } from 'react-i18next';
import { updateProfileCache } from '../utils/cacheUtils';
import { COLORS } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

/* ============================================================
   RESPONSIVE SCALING — same system used across the app
   ============================================================ */

const { width } = Dimensions.get('window');
const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);
const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);

const PURPLE = '#6421B5';

export default function MapPickerScreen({ navigation, route }) {
  const { t } = useTranslation();
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(route.params?.existingLocation || null);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!selected) {
      showAlert({
        title: t('mapPicker.alerts.selectionRequiredTitle'),
        message: t('mapPicker.alerts.selectionRequiredMessage'),
        type: 'warning',
      });
      return;
    }

    const returnTo = route.params?.returnTo;

    // Return selected location to forms that manage their own save action
    if (returnTo === 'SignUp' || returnTo === 'RequestCargo' || returnTo === 'EditProfile') {
      navigation.navigate({
        name: returnTo,
        params: {
          ...route.params,
          selectedLocation: selected,
        },
        merge: true,
      });
      return;
    }

    // Otherwise, we assume it's a direct profile/home update
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        await axios.post(
          `${API_URL}/api/mobile/auth_mobile/update-location`,
          {
            lat: selected.latitude || selected.lat,
            lng: selected.longitude || selected.lng,
            address: selected.address || '',
            place_id: selected.placeId || selected.place_id,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        // Update the profile cache so HomeScreen and RequestCargo reflect the new location immediately
        await updateProfileCache(prev => ({
          ...prev,
          location: {
            address: selected.address || '',
            lat: selected.latitude || selected.lat,
            lng: selected.longitude || selected.lng,
            place_id: selected.placeId || selected.place_id || null,
          },
        }));

        showAlert({
          title: t('mapPicker.alerts.updatedTitle'),
          message: t('mapPicker.alerts.updatedMessage'),
          type: 'success',
          onConfirm: () => navigation.goBack(),
        });
      } else {
        // Fallback for unexpected cases where no token exists but returnTo is also missing
        navigation.goBack();
      }
    } catch (error) {
      console.log('Update location error:', error);
      showAlert({
        title: t('mapPicker.alerts.updateFailedTitle'),
        message: t('mapPicker.alerts.updateFailedMessage'),
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const addressLabel = selected?.address
    ? selected.address
    : selected?.latitude != null
    ? `${Number(selected.latitude).toFixed(5)}, ${Number(selected.longitude).toFixed(5)}`
    : null;

  return (
    <View style={styles.container}>
      <GoogleMapView onLocationSelect={coord => setSelected(coord)} />

      {/* ================= FLOATING BACK BUTTON ================= */}
      <TouchableOpacity
        style={[styles.backButton, { top: insets.top + s(80) }]}
        onPress={() => navigation.goBack()}
        activeOpacity={0.85}
      >
        <Icon name="arrow-back" size={s(20)} color={PURPLE} />
      </TouchableOpacity>

      {/* ================= FLOATING HINT (no selection yet) ================= */}
      {!selected && (
        <View style={[styles.hintPill, { top: insets.top + s(12) }]}>
          <Icon name="finger-print-outline" size={s(14)} color={PURPLE} />
          <Text style={styles.hintText}>{t('mapPicker.tapHint')}</Text>
        </View>
      )}

      {/* ================= BOTTOM SHEET ================= */}
      <View style={[styles.sheet, { paddingBottom: insets.bottom + s(125) }]}>
        {/* Address preview */}
        <View style={styles.addressRow}>
          <View
            style={[
              styles.addressIcon,
              selected && styles.addressIconActive,
            ]}
          >
            <Icon
              name="location"
              size={s(18)}
              color={selected ? COLORS.white : PURPLE}
            />
          </View>

          <View style={styles.addressTextWrap}>
            <Text style={styles.addressLabel}>
              {selected ? t('mapPicker.selectedLocation') : t('mapPicker.noLocationSelected')}
            </Text>
            <Text
              style={[
                styles.addressValue,
                !addressLabel && styles.addressValueMuted,
              ]}
              numberOfLines={2}
            >
              {addressLabel || t('mapPicker.tapAnywhereHint')}
            </Text>
          </View>
        </View>

        {/* Confirm button */}
        <TouchableOpacity
          style={[styles.confirmButton, (!selected || loading) && styles.confirmButtonDisabled]}
          onPress={handleConfirm}
          disabled={loading || !selected}
          activeOpacity={0.88}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.buttonText}>{t('mapPicker.confirmLocation')}</Text>
              <Icon name="arrow-forward" size={s(17)} color={COLORS.white} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  /* ================= FLOATING BACK BUTTON ================= */
  backButton: {
    position: 'absolute',
    left: s(18),
    width: s(42),
    height: s(42),
    borderRadius: s(21),
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },

  /* ================= HINT PILL ================= */
  hintPill: {
    position: 'absolute',
    right: s(18),
    left: s(70),
    height: s(42),
    borderRadius: s(21),
    backgroundColor: 'rgba(255,255,255,0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: s(12),
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  hintText: {
    color: PURPLE,
    fontSize: fs(11, 9),
    fontWeight: '700',
    marginLeft: s(6),
  },

  /* ================= BOTTOM SHEET ================= */
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderTopLeftRadius: s(28),
    borderTopRightRadius: s(28),
    paddingHorizontal: s(20),
    paddingTop: s(20),
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 10,
  },

  /* ================= ADDRESS PREVIEW ================= */
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(100,33,181,0.06)',
    borderRadius: s(16),
    padding: s(12),
    marginBottom: s(16),
  },
  addressIcon: {
    width: s(42),
    height: s(42),
    borderRadius: s(14),
    backgroundColor: 'rgba(100,33,181,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: s(12),
  },
  addressIconActive: {
    backgroundColor: PURPLE,
  },
  addressTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  addressLabel: {
    color: '#8F8F8F',
    fontSize: fs(9.5, 8),
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: s(3),
  },
  addressValue: {
    color: '#28105B',
    fontSize: fs(12.5, 11),
    fontWeight: '600',
    lineHeight: fs(17, 15),
  },
  addressValueMuted: {
    color: '#A29AB2',
    fontWeight: '500',
  },

  /* ================= CONFIRM BUTTON ================= */
  confirmButton: {
    height: s(54),
    borderRadius: s(16),
    backgroundColor: PURPLE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 9,
    elevation: 5,
  },
  confirmButtonDisabled: {
    backgroundColor: '#BDB3CC',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: fs(14, 12),
    marginRight: s(8),
  },
});