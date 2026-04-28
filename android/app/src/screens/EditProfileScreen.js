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
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

const EditProfileScreen = () => {
  const { showAlert } = useAlert();
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = route.params;

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.location?.address || '');
  const [location, setLocation] = useState(
    user?.location
      ? {
          latitude: user.location.lat ?? user.location.latitude ?? null,
          longitude: user.location.lng ?? user.location.longitude ?? null,
          address: user.location.address || '',
          placeId: user.location.place_id || user.location.placeId || '',
        }
      : null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (route.params?.selectedLocation) {
      setLocation(route.params.selectedLocation);
      setAddress(route.params.selectedLocation.address || '');
    }
  }, [route.params?.selectedLocation]);

  const getLocationLabel = () => {
    if (!location) return 'Pick location on map';
    if (location.address) return location.address;
    if (location.latitude != null && location.longitude != null) {
      return `${location.latitude}, ${location.longitude}`;
    }
    return 'Location selected';
  };

  const handleUpdate = async () => {
    if (!name || !phone) {
      showAlert({
        title: 'Error',
        message: 'Name and phone are required',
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
            place_id: location.placeId || location.place_id || null,
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );
      }

      await axios.put(
        `${API_URL}/api/mobile/auth_mobile/profile`,
        { name, phone, address },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      showAlert({
        title: 'Success',
        message: 'Profile updated successfully',
        type: 'success',
        onConfirm: () => navigation.goBack(),
      });
    } catch (error) {
      console.log('Update profile error:', error);
      showAlert({
        title: 'Error',
        message: 'Failed to update profile',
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
        <Text style={styles.headerTitle}>Edit Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputWrapper}>
              <Icon name="person-outline" size={20} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Full Name"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputWrapper}>
              <Icon name="call-outline" size={20} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone Number"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            <View style={styles.inputWrapper}>
              <Icon
                name="location-outline"
                size={20}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="Address"
                multiline
              />
            </View>
          </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Your Location</Text>
              <TouchableOpacity
                style={styles.locationButton}
                onPress={() => navigation.navigate('MapPicker', {
                  existingLocation: location,
                  returnTo: 'EditProfile'
                })}
              >
                <Icon name="location-outline" size={20} color={location ? COLORS.success : COLORS.primary} />
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.locationText, location && { color: COLORS.success }]}
                >
                  {getLocationLabel()}
                </Text>
                <Icon name="chevron-forward" size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleUpdate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: { marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.white },
  scrollContent: { padding: 20 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 20,
    ...SHADOW,
  },
  inputGroup: { marginBottom: 20 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  input: { flex: 1, height: 50, color: COLORS.text, marginLeft: 10 },
  saveButton: {
    backgroundColor: COLORS.primary,
    height: 55,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16 },
});
