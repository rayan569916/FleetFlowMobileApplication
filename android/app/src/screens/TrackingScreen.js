import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  ActivityIndicator,
  Animated
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import GoogleMapView from '../components/GoogleMapView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '@env';
import { useFocusEffect } from '@react-navigation/native';
import AppBackground from '../components/AppBackground';

const MAP_REGION = {
  latitude: 24.6877, // Riyadh
  longitude: 46.7219,
  latitudeDelta: 16,
  longitudeDelta: 16,
};

const TrackingScreen = ({ route }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedCargo, setSelectedCargo] = useState(null);
  const [activeTab, setActiveTab] = useState('timeline');
  const [trackingTimeline, setTrackingTimeline] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Pre-load a specific cargo if passed from HomeScreen details button
  const preSelectedId = route?.params?.cargoId;

  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, [])
  );

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/mobile/requests/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(res.data.filter(r => r.invoice?.invoice_number != null) || []);
      
      if (preSelectedId) {
        const found = res.data.find(r => r.id === preSelectedId);
        if (found) handleSelectCargo(found);
      }
    } catch (err) {
      console.log('Error fetching tracking requests', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to generate a dummy timeline from status
  const generateTimeline = (cargo) => {
    // Just a mocked progress sequence for UI presentation based on status
    const sequence = [
      { status: 'Pending', label: 'Order Placed', icon: 'document-text', color: COLORS.primary },
      { status: 'Processing', label: 'Processing at Hub', icon: 'cube', color: COLORS.warning },
      { status: 'Invoice_Created', label: 'In Transit', icon: 'airplane', color: COLORS.accent },
      { status: 'Completed', label: 'Delivered', icon: 'checkmark-circle', color: COLORS.success }
    ];

    let currentStepIndex = sequence.findIndex(s => s.status === cargo.status);
    if (currentStepIndex === -1) currentStepIndex = 0; // fallback

    return sequence.map((step, idx) => ({
      ...step,
      isCompleted: idx <= currentStepIndex,
      isCurrent: idx === currentStepIndex,
      date: cargo.created_at ? new Date(cargo.created_at).toLocaleDateString() : 'Pending'
    }));
  };

  // ── Status → icon / color map ──────────────────────────────────────────────
  const STATUS_MAP = {
    // Booking & pickup
    'Booking done':                          { icon: 'calendar-outline',          color: COLORS.primary },
    'Shipment Picked Up':                    { icon: 'cube-outline',               color: COLORS.success },
    'In Shop':                               { icon: 'storefront-outline',         color: COLORS.primary },

    // Origin facility
    'Arrived at Origin Facility':            { icon: 'business-outline',           color: COLORS.primary },
    'Departed to Origin Warehouse':          { icon: 'arrow-forward-circle-outline', color: COLORS.warning },

    // Container / port
    'Container Loading in Progress':         { icon: 'reload-circle-outline',      color: COLORS.warning },
    'Container Loading Completed':           { icon: 'checkmark-done-circle-outline', color: COLORS.success },
    'Port Handling Completed':               { icon: 'boat-outline',               color: COLORS.primary },
    'Loaded on Vessel':                      { icon: 'navigate-outline',           color: COLORS.primary },

    // Customs (origin)
    'Under Customs Inspection':              { icon: 'search-outline',             color: COLORS.warning },
    'Customs Inspection Completed':          { icon: 'shield-checkmark-outline',   color: COLORS.success },
    'Customs Clearance':                     { icon: 'document-text-outline',      color: COLORS.warning },

    // Transit
    'Departed Origin Country':               { icon: 'airplane-outline',           color: COLORS.accent },
    'Arrived at Destination Port':           { icon: 'boat-outline',             color: COLORS.primary },

    // Customs (destination)
    'Under Customs Clearance':               { icon: 'lock-closed-outline',        color: COLORS.warning },
    'Customs Cleared \u2013 Transferred to Warehouse': { icon: 'lock-open-outline', color: COLORS.success },

    // Last-mile
    'In Transit to Destination Hub':         { icon: 'car-outline',                color: COLORS.primary },
    'Arrived at Destination Hub':            { icon: 'home-outline',               color: COLORS.primary },
    'Out for Delivery':                      { icon: 'bicycle-outline',            color: COLORS.warning },
    'Delivered':                             { icon: 'checkmark-circle-outline',   color: COLORS.success },
  };

  const resolveStatusMeta = (statusLabel) => {
    // Exact match first, then case-insensitive partial match, then default
    if (STATUS_MAP[statusLabel]) return STATUS_MAP[statusLabel];
    const lower = statusLabel.toLowerCase();
    const found = Object.keys(STATUS_MAP).find(k => k.toLowerCase() === lower);
    if (found) return STATUS_MAP[found];
    return { icon: 'ellipse-outline', color: COLORS.textMuted };
  };

  const handleSelectCargo = async (cargo) => {
    setSelectedCargo(cargo);
    setActiveTab('timeline');
    setTrackingTimeline(null);
    setLoadingDetails(true);

    try {
      if (cargo.invoice && cargo.invoice.invoice_number) {
        const res = await axios.get(`${API_URL}/api/tracking/invoices/${cargo.invoice.invoice_number}`);
        if (res.data && res.data.timeline && res.data.timeline.length > 0) {
          const realTimeline = res.data.timeline.map((t) => {
            const meta = resolveStatusMeta(t.status);
            return {
              status: t.status,
              label: t.status,
              icon: meta.icon,
              color: meta.color,
              isCompleted: true,
              date: new Date(t.timestamp).toLocaleDateString(),
              location: t.location + (t.description ? ` - ${t.description}` : ''),
            };
          });
          setTrackingTimeline(realTimeline);
        } else {
          setTrackingTimeline(generateTimeline(cargo));
        }
      } else {
        setTrackingTimeline(generateTimeline(cargo));
      }
    } catch (err) {
      console.log('Error fetching real tracking events', err);
      setTrackingTimeline(generateTimeline(cargo));
    } finally {
      setLoadingDetails(false);
    }
  };

  const getMapMarkers = (cargo) => {
    const markers = [];
    if (cargo.pickup_lat && cargo.pickup_lng) {
      markers.push({
        id: 'pickup',
        latitude: cargo.pickup_lat,
        longitude: cargo.pickup_lng,
        title: 'Pickup Location',
        description: cargo.pickup_address,
        color: COLORS.success
      });
    } else {
      // Mock origin
      markers.push({ id: 'po', latitude: 15.5527, longitude: 32.5324, title: 'Origin', color: COLORS.success });
    }
    
    if (cargo.dropoff_lat && cargo.dropoff_lng) {
      markers.push({
        id: 'dropoff',
        latitude: cargo.dropoff_lat,
        longitude: cargo.dropoff_lng,
        title: 'Dropoff Location',
        description: cargo.dropoff_address,
        color: COLORS.primary
      });
    } else {
      // Mock destination
      markers.push({ id: 'pd', latitude: 24.6877, longitude: 46.7219, title: 'Destination', color: COLORS.primary });
    }
    return markers;
  };

  // ── Render List View ──
  const renderListView = () => {
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      );
    }

    if (requests.length === 0) {
      return (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Icon name="cube-outline" size={56} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>No shipments to track</Text>
          <Text style={styles.emptyDesc}>
            You haven't made any cargo requests yet.
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={requests}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{ padding: SPACING.lg }}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.cargoCard}
            onPress={() => handleSelectCargo(item)}
          >
            <View style={styles.cargoCardHeader}>
              <Text style={styles.cargoIdText}>#{item.id} - {item.cargo_description}</Text>
              <View style={styles.statusBadgeSmall}>
                <Text style={styles.statusTextSmall}>{item?.invoice?.invoice_number || 'No Invoice'}</Text>
              </View>
            </View>
            <View style={styles.cargoRoute}>
              <Icon name="location" size={16} color={COLORS.success} />
              <Text numberOfLines={1} style={styles.addressText}>{item.pickup_address}</Text>
            </View>
            <View style={styles.routeDivider} />
            <View style={styles.cargoRoute}>
              <Icon name="flag" size={16} color={COLORS.primary} />
              <Text numberOfLines={1} style={styles.addressText}>{item.dropoff_address}</Text>
            </View>
            <View style={{ marginTop: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end'}}>
              <Text style={{color: COLORS.primary, fontWeight: 'bold', fontSize: 13, marginRight: 5}}>Track Cargo</Text>
              <Icon name="arrow-forward" size={16} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
        )}
      />
    );
  };

  // ── Render Detail View ──
  const renderDetailView = () => {
    const timeline = trackingTimeline || [];
    const markers = getMapMarkers(selectedCargo);

    return (
      <View style={styles.body}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.detailScrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        <View style={styles.detailContainer}>
            <View style={styles.tabBar}>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'timeline' && styles.tabActive]}
                onPress={() => setActiveTab('timeline')}
              >
                <Icon name="list-outline" size={16} color={activeTab === 'timeline' ? COLORS.primary : COLORS.textMuted} />
                <Text style={[styles.tabLabel, activeTab === 'timeline' && styles.tabLabelActive]}>Timeline</Text>
              </TouchableOpacity>
              {/* <TouchableOpacity
                style={[styles.tab, activeTab === 'map' && styles.tabActive]}
                onPress={() => setActiveTab('map')}
              >
                <Icon name="map-outline" size={16} color={activeTab === 'map' ? COLORS.primary : COLORS.textMuted} />
                <Text style={[styles.tabLabel, activeTab === 'map' && styles.tabLabelActive]}>Map</Text>
              </TouchableOpacity> */}
            </View>

            {/* Timeline Tab */}
            {activeTab === 'timeline' && (
              <View style={styles.scrollContent}>
                <Text style={styles.historyTitle}>Shipment Progress for #{selectedCargo.id}</Text>
                {loadingDetails ? (
                  <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 20 }} />
                ) : (
                  timeline.map((item, index) => (
                    <View key={index} style={styles.timelineItem}>
                      <View style={styles.dateContainer}>
                        <Text style={styles.dateText}>{item.isCompleted ? item.date : '--'}</Text>
                      </View>
                      <View style={styles.indicatorContainer}>
                        <View style={[styles.dot, { backgroundColor: item.isCompleted ? item.color : COLORS.border }]} />
                        {index !== timeline.length - 1 && <View style={styles.line} />}
                      </View>
                      <View style={styles.statusContainer}>
                        <View style={styles.statusHeader}>
                          <Icon name={item.icon} size={18} color={item.isCompleted ? item.color : COLORS.textMuted} />
                          <Text style={[styles.statusText, { color: item.isCompleted ? item.color : COLORS.textMuted }]}>
                            {item.label}
                          </Text>
                        </View>
                        <Text style={styles.locationText}>{item.location || (item.isCompleted ? 'Updated successfully' : 'Pending step')}</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}

            {/* Map Tab */}
            {activeTab === 'map' && (
              <View style={styles.mapContainer}>
                <GoogleMapView
                  markers={markers}
                  initialRegion={{
                      latitude: markers[0].latitude,
                      longitude: markers[0].longitude,
                      latitudeDelta: 10,
                      longitudeDelta: 10
                  }}
                  showUserLocation={false}
                  style={styles.mapStyle}
                />
                <View style={styles.legend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.success }]} />
                    <Text style={styles.legendLabel}>Origin</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
                    <Text style={styles.legendLabel}>Destination</Text>
                  </View>
                </View>
              </View>
            )}
        </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <View style={styles.header}>
        {selectedCargo ? (
          <TouchableOpacity
            onPress={() => setSelectedCargo(null)}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={22} color={COLORS.white} />
            <Text style={styles.backButtonText}>Back to List</Text>
          </TouchableOpacity>
        ) : null}
        <Text style={styles.headerTitle}>
          {selectedCargo ? 'Tracking Details' : 'My Shipments'}
        </Text>
        {!selectedCargo && (
          <Text style={styles.headerSub}>Select a shipment below to view tracking</Text>
        )}
      </View>

      {selectedCargo ? renderDetailView() : renderListView()}
    </View>
  );
};

export default TrackingScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent'},
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
    ...SHADOW.base,
  },
  headerTitle: { color: COLORS.accent, fontSize: FONTS.title, fontWeight: 'bold', marginBottom: 4 },
  headerSub: { color: 'rgba(255,255,255,0.65)', fontSize: FONTS.small },

  cargoCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    ...SHADOW.base,
    elevation: 3
  },
  cargoCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cargoIdText: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, flex: 1 },
  statusBadgeSmall: { backgroundColor: '#f3eef6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusTextSmall: { color: COLORS.primary, fontSize: 11, fontWeight: 'bold' },
  cargoRoute: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  addressText: { fontSize: 13, color: COLORS.textMuted, marginLeft: 8, flex: 1 },
  routeDivider: { borderLeftWidth: 1, borderColor: COLORS.border, height: 15, marginLeft: 7, marginVertical: 2 },

  body: { flex: 1, marginTop: SPACING.md },
  detailScrollContent: { paddingBottom: SPACING.xxxl },
  detailContainer: { backgroundColor: COLORS.background, borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl, paddingTop: SPACING.md, overflow: 'hidden' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    elevation: 2,
    marginBottom: SPACING.md
  },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.sm, gap: 6 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: COLORS.primary, backgroundColor: '#f3eef6' },
  tabLabel: { fontSize: FONTS.body, color: COLORS.textMuted, fontWeight: '600' },
  tabLabelActive: { color: COLORS.primary },

  scrollContent: { padding: SPACING.lg },
  historyTitle: { fontSize: FONTS.large, fontWeight: 'bold', color: COLORS.primary, marginBottom: SPACING.lg },
  timelineItem: { flexDirection: 'row', minHeight: 70 },
  dateContainer: { width: 80, paddingTop: 5 },
  dateText: { fontSize: FONTS.small, color: COLORS.textLight, fontWeight: 'bold' },
  indicatorContainer: { width: 30, alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, zIndex: 1, ...SHADOW.soft },
  line: { width: 2, flex: 1, backgroundColor: COLORS.border, marginVertical: -5, alignSelf: 'center' },
  statusContainer: { flex: 1, paddingLeft: SPACING.sm, paddingBottom: SPACING.xl },
  statusHeader: { flexDirection: 'row', alignItems: 'center' },
  statusText: { fontSize: FONTS.medium, fontWeight: 'bold', marginLeft: 8 },
  locationText: { fontSize: FONTS.body, color: COLORS.textMuted, marginTop: 2 },

  mapContainer: { flex: 1, marginHorizontal: SPACING.lg },
  mapStyle: { flex: 1, borderRadius: RADIUS.md, overflow: 'hidden' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: SPACING.lg, paddingVertical: SPACING.sm, backgroundColor: COLORS.white, borderRadius: RADIUS.sm, marginTop: SPACING.sm, elevation: 1, marginBottom: SPACING.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: FONTS.small, color: COLORS.textMuted, fontWeight: '600' },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  emptyIcon: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#f3eef6', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
  emptyTitle: { fontSize: FONTS.large, fontWeight: 'bold', color: COLORS.primary },
  emptyDesc: { fontSize: FONTS.body, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.sm, lineHeight: 22 },

  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xs },
  backButtonText: { color: 'rgba(255,255,255,0.85)', fontSize: FONTS.body, fontWeight: '600', marginLeft: 6 },
});
