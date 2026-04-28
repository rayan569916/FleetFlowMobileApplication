import React, { useState } from 'react';
import { View, ActivityIndicator, StyleSheet, TouchableOpacity, Text } from 'react-native';
import GoogleMapView from '../components/GoogleMapView';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

export default function MapPickerScreen({ navigation, route }) {
  const { showAlert } = useAlert();
  const [selected, setSelected] = useState(route.params?.existingLocation || null);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!selected) {
      showAlert({
        title: 'Selection Required',
        message: 'Please select a location on the map first.',
        type: 'warning'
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
          selectedLocation: selected 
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
        await axios.post(`${API_URL}/api/mobile/auth_mobile/update-location`, {
          lat: selected.latitude || selected.lat,
          lng: selected.longitude || selected.lng,
          address: selected.address || '',
          place_id: selected.placeId || selected.place_id
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        showAlert({
          title: 'Location Updated',
          message: 'Your address has been saved successfully!',
          type: 'success',
          onConfirm: () => navigation.goBack()
        });
      } else {
        // Fallback for unexpected cases where no token exists but returnTo is also missing
        navigation.goBack();
      }
    } catch (error) {
      console.log('Update location error:', error);
      showAlert({
        title: 'Update Failed',
        message: 'Failed to update location. Please try again.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <GoogleMapView
        onLocationSelect={(coord) => setSelected(coord)}
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.confirmButton, !selected && styles.disabledButton]} 
          onPress={handleConfirm}
          disabled={loading || !selected}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Confirm Location</Text>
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
  buttonContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    height: 55,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  disabledButton: {
    backgroundColor: COLORS.textMuted,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16,
  }
});
