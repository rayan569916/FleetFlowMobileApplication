import React, { useRef, useState } from 'react';
import { StyleSheet, View, Text, } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Callout } from 'react-native-maps';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { MAPS_API_KEY } from '@env';
import { useTranslation } from 'react-i18next';

import { COLORS, FONTS, RADIUS, SPACING } from '../constants/theme';



const DEFAULT_REGION = {
  latitude: 24.7136,
  longitude: 46.6753,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const placesApiKey = MAPS_API_KEY;

const GoogleMapView = ({
  markers = [],
  initialRegion = DEFAULT_REGION,
  style,
  showUserLocation = true,
  onMapReady,
  onLocationSelect,
}) => {
  const { t } = useTranslation();
  const mapRef = useRef(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const insets = useSafeAreaInsets();

  const handleMapPress = (event) => {
    const coord = event.nativeEvent.coordinate;
    setSelectedLocation(coord);
    if (onLocationSelect) onLocationSelect(coord);
  };

const handlePlaceSelect = (data, details = null) => {
  const location = details?.geometry?.location;
  if (!location) return;

  const selected = {
    latitude: location.lat,
    longitude: location.lng,
    address: data.description,
    placeId: data.place_id,
  };

  setSelectedLocation(selected);

  mapRef.current?.animateToRegion(
    {
      latitude: selected.latitude,
      longitude: selected.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    },
    500,
  );

  if (onLocationSelect) onLocationSelect(selected);
};

  return (
    <View style={[styles.container, style]}>
      {placesApiKey ? (
        <GooglePlacesAutocomplete
          placeholder={t('mapView.searchPlaceholder')}
          fetchDetails
          onPress={handlePlaceSelect}
          query={{
            key: placesApiKey,
            language: 'en',
          }}
          GooglePlacesDetailsQuery={{
            fields: 'geometry,name,formatted_address',
          }}
          debounce={250}
          minLength={2}
          listViewDisplayed="auto"
          keepResultsAfterBlur={false}
          enablePoweredByContainer={false}
          keyboardShouldPersistTaps="handled"
          nearbyPlacesAPI="GooglePlacesSearch"
          returnKeyType="search"
          onFail={(error) => {
            console.warn('Places autocomplete failed:', error);
          }}
          styles={{
            container: [styles.searchContainer, { top: insets.top + 10 }],
            textInputContainer: styles.searchInputContainer,
            textInput: styles.searchInput,
            listView: styles.searchList,
            row: styles.searchRow,
            description: styles.searchDescription,
            separator: styles.searchSeparator,

          }}
        />
      ) : (
        <View style={styles.missingKeyBanner}>
          <Text style={styles.missingKeyText}>
            {t('mapView.missingApiKey')}
          </Text>
        </View>
      )}

      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={showUserLocation}
        showsMyLocationButton={showUserLocation}
        mapType="standard"
        onMapReady={onMapReady}
        toolbarEnabled={false}
        onPress={handleMapPress}
      >
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            coordinate={{
              latitude: marker.latitude,
              longitude: marker.longitude,
            }}
            pinColor={marker.color || COLORS.primary}
          >
            <Callout>
              <View style={styles.callout}>
                {marker.title ? (
                  <Text style={styles.calloutTitle}>{marker.title}</Text>
                ) : null}
                {marker.description ? (
                  <Text style={styles.calloutDesc}>{marker.description}</Text>
                ) : null}
              </View>
            </Callout>
          </Marker>
        ))}

        {selectedLocation ? (
          <Marker coordinate={selectedLocation} pinColor={COLORS.accent}>
            <Callout>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{t('mapView.selectedLocation')}</Text>
                <Text style={styles.calloutDesc}>
                  {selectedLocation.latitude.toFixed(5)}, {selectedLocation.longitude.toFixed(5)}
                </Text>
              </View>
            </Callout>
          </Marker>
        ) : null}
      </MapView>
    </View>
  );
};

export default GoogleMapView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  searchContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 30,
    elevation: 30,
  },
  searchInputContainer: {
    backgroundColor: 'transparent',
  },
  searchInput: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 45,
    fontSize: 14,
    color: COLORS.text,
  },
  searchList: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    marginTop: 6,
    maxHeight: 220,
    elevation: 30,
    zIndex: 30,
  },
  searchRow: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  searchDescription: {
    color: COLORS.text,
    fontSize: FONTS.body,
  },
  searchSeparator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E2E2E2',
  },
  missingKeyBanner: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 30,
    elevation: 30,
    backgroundColor: '#FFF3CD',
    borderColor: '#F4D58D',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  missingKeyText: {
    color: '#7A5B00',
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  callout: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
  },
  calloutTitle: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  calloutDesc: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },
});
