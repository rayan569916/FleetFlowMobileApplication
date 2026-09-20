import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '@env';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import GuestGate from '../components/GuestGate';

const { width } = Dimensions.get('window');
const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);
const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);
const CONTENT_WIDTH = Math.min(width - s(32), s(409));
const PAGE_PADDING = Math.max((width - CONTENT_WIDTH) / 2, s(16));

const trackingBg = require('../assets/figma_tracking/tracking_bg.png');
const cardCurve = require('../assets/figma_tracking/tracking_card_curve.png');
const iconYellow = require('../assets/figma_tracking/tracking_icon_primary.png');
const iconPurple = require('../assets/figma_tracking/tracking_icon_secondary.png');

const FILTERS = [
  {
    key: 'all',
    labelKey: 'tracking.filters.all',
    icon: 'cube',
  },
  {
    key: 'Processing',
    labelKey: 'tracking.filters.processing',
    icon: 'time',
  },
  {
    key: 'Invoice_Created',
    labelKey: 'tracking.filters.invoiceCreated',
    icon: 'checkmark-circle-outline',
  },
  {
    key: 'Completed',
    labelKey: 'tracking.filters.completed',
    icon: 'checkmark-done-circle-outline',
  },
  {
    key: 'Pending',
    labelKey: 'tracking.filters.pending',
    icon: 'time-outline',
  },
  {
    key: 'Accepted',
    labelKey: 'tracking.filters.accepted',
    icon: 'airplane',
  },
  {
    key: 'Canceled',
    labelKey: 'tracking.filters.canceled',
    icon: 'close-circle-outline',
  },
];

const STATUS_META = {
  Accepted: {
    labelKey: 'statuses.accepted',
    color: '#57C7C7',
    bg: 'rgba(0,255,242,0.22)',
    icon: 'airplane',
  },

  Invoice_Created: {
    labelKey: 'statuses.invoiceCreated',
    color: '#13624F',
    bg: 'rgba(33,141,115,0.2)',
    icon: 'checkmark-circle-outline',
  },

  Pending: {
    labelKey: 'statuses.pending',
    color: '#CD911A',
    bg: 'rgba(255,194,0,0.22)',
    icon: 'time',
  },

  Canceled: {
    labelKey: 'statuses.canceled',
    color: '#C70039',
    bg: 'rgba(255,100,120,0.18)',
    icon: 'close-circle-outline',
  },

  Completed: {
    labelKey: 'statuses.completed',
    color: '#6421B5',
    bg: 'rgba(100,33,181,0.14)',
    icon: 'checkmark-circle-outline',
  },

  Processing: {
    labelKey: 'statuses.processing',
    color: '#CD911A',
    bg: 'rgba(255,194,0,0.22)',
    icon: 'time',
  },
};
// Statuses: Pending, Accepted, Invoice_Created, Canceled
const resolveShipmentState = (status = '') => {
  const value = String(status).trim().toLowerCase();

  if (value.includes('pending')) {
    return 'Pending';
  }

  if (value.includes('processing')) {
    return 'Processing';
  }

  if (value.includes('accepted')) {
    return 'Accepted';
  }

  if (value.includes('invoice_created')) {
    return 'Invoice_Created';
  }

  if (value.includes('completed')) {
    return 'Completed';
  }

  if (value.includes('canceled') || value.includes('cancelled')) {
    return 'Canceled';
  }

  return 'Pending';
};

const TrackingScreen = ({ route }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCargo, setSelectedCargo] = useState(null);
  const [trackingTimeline, setTrackingTimeline] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const preSelectedId = route?.params?.cargoId;

  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, []),
  );

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const res = await axios.get(`${API_URL}/api/mobile/requests/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const items =
        res.data?.filter(r => r.invoice?.invoice_number != null) || [];
      setRequests(items);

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

  const generateTimeline = cargo => {
    const sequence = [
      {
        status: 'Pending',
        label: t('tracking.timeline.orderPlaced'),
        icon: 'document-text',
        color: COLORS.primary,
      },
      {
        status: 'Processing',
        label: t('tracking.timeline.processingAtHub'),
        icon: 'cube',
        color: COLORS.warning,
      },
      {
        status: 'Invoice_Created',
        label: t('tracking.timeline.inTransit'),
        icon: 'airplane',
        color: COLORS.accent,
      },
      {
        status: 'Completed',
        label: t('tracking.timeline.delivered'),
        icon: 'checkmark-circle',
        color: COLORS.success,
      },
    ];

    let currentStepIndex = sequence.findIndex(
      step => step.status === cargo.status,
    );
    if (currentStepIndex === -1) currentStepIndex = 0;

    return sequence.map((step, idx) => ({
      ...step,
      isCompleted: idx <= currentStepIndex,
      isCurrent: idx === currentStepIndex,
      date: cargo.created_at
        ? new Date(cargo.created_at).toLocaleDateString()
        : t('tracking.timeline.pending'),
    }));
  };

  const statusIconMap = {
    'Booking done': { icon: 'calendar-outline', color: COLORS.primary },
    'Shipment Picked Up': { icon: 'cube-outline', color: COLORS.success },
    'In Shop': { icon: 'storefront-outline', color: COLORS.primary },
    'Arrived at Origin Facility': {
      icon: 'business-outline',
      color: COLORS.primary,
    },
    'Departed to Origin Warehouse': {
      icon: 'arrow-forward-circle-outline',
      color: COLORS.warning,
    },
    'Container Loading in Progress': {
      icon: 'reload-circle-outline',
      color: COLORS.warning,
    },
    'Container Loading Completed': {
      icon: 'checkmark-done-circle-outline',
      color: COLORS.success,
    },
    'Port Handling Completed': { icon: 'boat-outline', color: COLORS.primary },
    'Loaded on Vessel': { icon: 'navigate-outline', color: COLORS.primary },
    'Under Customs Inspection': {
      icon: 'search-outline',
      color: COLORS.warning,
    },
    'Customs Inspection Completed': {
      icon: 'shield-checkmark-outline',
      color: COLORS.success,
    },
    'Customs Clearance': {
      icon: 'document-text-outline',
      color: COLORS.warning,
    },
    'Departed Origin Country': {
      icon: 'airplane-outline',
      color: COLORS.accent,
    },
    'Arrived at Destination Port': {
      icon: 'boat-outline',
      color: COLORS.primary,
    },
    'Under Customs Clearance': {
      icon: 'lock-closed-outline',
      color: COLORS.warning,
    },
    'Customs Cleared - Transferred to Warehouse': {
      icon: 'lock-open-outline',
      color: COLORS.success,
    },
    'In Transit to Destination Hub': {
      icon: 'car-outline',
      color: COLORS.primary,
    },
    'Arrived at Destination Hub': {
      icon: 'home-outline',
      color: COLORS.primary,
    },
    'Out for Delivery': { icon: 'bicycle-outline', color: COLORS.warning },
    Delivered: { icon: 'checkmark-circle-outline', color: COLORS.success },
  };

  const resolveStatusMeta = statusLabel => {
    if (statusIconMap[statusLabel]) return statusIconMap[statusLabel];
    const lower = String(statusLabel).toLowerCase();
    const found = Object.keys(statusIconMap).find(
      key => key.toLowerCase() === lower,
    );
    if (found) return statusIconMap[found];
    return { icon: 'ellipse-outline', color: COLORS.textMuted };
  };

  const handleSelectCargo = async cargo => {
    setSelectedCargo(cargo);
    setTrackingTimeline(null);
    setLoadingDetails(true);

    try {
      if (cargo.invoice?.invoice_number) {
        const res = await axios.get(
          `${API_URL}/api/tracking/invoices/${cargo.invoice.invoice_number}`,
        );
        if (res.data?.timeline?.length > 0) {
          const realTimeline = res.data.timeline.map(event => {
            const meta = resolveStatusMeta(event.status);
            return {
              status: event.status,
              label: event.status,
              icon: meta.icon,
              color: meta.color,
              isCompleted: true,
              date: new Date(event.timestamp).toLocaleDateString(),
              location:
                event.location +
                (event.description ? ` - ${event.description}` : ''),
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

  const filterCounts = useMemo(() => {
    const counts = {
      all: requests.length,
      Processing: 0,
      Invoice_Created: 0,
      Completed: 0,
      Pending: 0,
      Accepted: 0,
      Canceled: 0,
    };

    requests.forEach(item => {
      const state = resolveShipmentState(item.status);

      if (counts[state] !== undefined) {
        counts[state] += 1;
      }
    });

    return counts;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return requests.filter(item => {
      /*
       * Resolve the actual shipment status
       */
      const shipmentState = resolveShipmentState(item.status);

      /*
       * Status filter
       */
      const matchesFilter = filter === 'all' || shipmentState === filter;

      /*
       * Build searchable text
       *
       * Search supports:
       * - Shipment ID
       * - Cargo description
       * - Pickup address
       * - Dropoff address
       * - Invoice number
       * - Status
       */
      const searchable = [
        item.id,
        item.cargo_description,
        item.pickup_address,
        item.dropoff_address,
        item.invoice?.invoice_number,
        item.status,
        shipmentState,
      ]
        .filter(value => value !== null && value !== undefined)
        .join(' ')
        .toLowerCase();

      /*
       * Search filter
       */
      const matchesSearch = !query || searchable.includes(query);

      /*
       * Both conditions must match
       */
      return matchesFilter && matchesSearch;
    });
  }, [filter, requests, searchQuery]);

  const renderStatusPill = state => {
    const meta = STATUS_META[state] || STATUS_META.Pending;

    return (
      <View
        style={[
          styles.statusPill,
          {
            backgroundColor: meta.bg,
          },
        ]}
      >
        <Icon name={meta.icon} size={s(11)} color={meta.color} />

        <Text
          style={[
            styles.statusPillText,
            {
              color: meta.color,
            },
          ]}
        >
          {t(meta.labelKey)}
        </Text>
      </View>
    );
  };

  const renderShipmentCard = (item, index) => {
    const state = resolveShipmentState(item.status);
    const iconBg = index % 2 === 0 ? iconPurple : iconYellow;
    const iconName =
      index % 4 === 0
        ? 'airplane'
        : index % 4 === 1
        ? 'boat'
        : index % 4 === 2
        ? 'cube'
        : 'airplane';

    return (
      <TouchableOpacity
        key={String(item.id)}
        activeOpacity={0.86}
        style={styles.shipmentCard}
        onPress={() => handleSelectCargo(item)}
      >
        <Image source={cardCurve} style={styles.cardCurve} resizeMode="cover" />
        <ImageBackground
          source={iconBg}
          style={styles.shipmentIconBg}
          resizeMode="stretch"
        >
          <Icon name={iconName} size={s(28)} color={COLORS.white} />
        </ImageBackground>

        <View style={styles.shipmentContent}>
          <View style={styles.shipmentHeader}>
            <Text style={styles.shipmentTitle} numberOfLines={1}>
              #{item.id} - {item.cargo_description || t('tracking.shipment')}
            </Text>
            <View style={styles.invoiceBadge}>
              <Text style={styles.invoiceText} numberOfLines={1}>
                {item.invoice?.invoice_number || t('tracking.noInvoice')}
              </Text>
            </View>
          </View>

          <View style={styles.routeRow}>
            <Icon name="location" size={s(15)} color="#10B981" />
            <Text style={styles.routeText} numberOfLines={1}>
              {item.pickup_address || t('tracking.pickupAddressUnavailable')}
            </Text>
          </View>
          <View style={styles.routeRow}>
            <Icon name="flag" size={s(14)} color="#6C3483" />
            <Text style={styles.routeText} numberOfLines={1}>
              {item.dropoff_address || t('tracking.dropoffAddressUnavailable')}
            </Text>
          </View>

          <View style={styles.cardFooter}>
            {renderStatusPill(state)}
            <TouchableOpacity
              activeOpacity={0.82}
              style={styles.trackButton}
              onPress={() => handleSelectCargo(item)}
            >
              <Text style={styles.trackButtonText}>
                {t('tracking.trackCargo')}
              </Text>
              <Icon name="arrow-forward" size={s(16)} color="#501A9F" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.82}
          style={styles.floatingArrow}
          onPress={() => handleSelectCargo(item)}
        >
          <Icon name="arrow-forward" size={s(18)} color="#501A9F" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderListView = () => (
    <ImageBackground
      source={trackingBg}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top + s(28),
            paddingBottom: insets.bottom + s(108),
          },
        ]}
      >
        {/* <View style={styles.topBar}>
          <TouchableOpacity style={styles.roundButton}>
            <Icon name="arrow-back" size={s(26)} color="#401B69" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.roundButton}>
            <Icon name="search" size={s(24)} color="#401B69" />
          </TouchableOpacity>
        </View> */}

        <View style={styles.titleRow}>
          <Text style={styles.titlePurple}>{t('tracking.titlePrefix')}</Text>
          <Text style={styles.titleGold}>{t('tracking.titleAccent')}</Text>
        </View>
        <Text style={styles.subtitle}>{t('tracking.subtitle')}</Text>

        <View style={styles.searchBox}>
          <Icon name="search" size={s(22)} color="#401B69" />

          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('tracking.searchPlaceholder')}
            placeholderTextColor="rgba(64,27,105,0.35)"
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearSearchButton}
              activeOpacity={0.7}
            >
              <Icon
                name="close-circle"
                size={s(18)}
                color="rgba(64,27,105,0.45)"
              />
            </TouchableOpacity>
          )}

          <View style={styles.tuneButton}>
            <Icon name="options-outline" size={s(20)} color="#401B69" />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map(item => {
            const active = filter === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.82}
                onPress={() => setFilter(item.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Icon
                  name={item.icon}
                  size={s(14)}
                  color={active ? COLORS.white : '#7E70AA'}
                />
                <Text
                  style={[styles.filterText, active && styles.filterTextActive]}
                >
                  {t(item.labelKey)}
                </Text>
                <View style={styles.countBubble}>
                  <Text style={styles.countText}>{filterCounts[item.key]}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#401B69" />
          </View>
        ) : filteredRequests.length ? (
          filteredRequests.map(renderShipmentCard)
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Icon name="cube-outline" size={s(48)} color="#401B69" />
            </View>
            <Text style={styles.emptyTitle}>
              {t('tracking.noShipmentsTitle')}
            </Text>
            <Text style={styles.emptyDesc}>
              {t('tracking.noShipmentsDescription')}
            </Text>
          </View>
        )}
      </ScrollView>
    </ImageBackground>
  );

  const renderDetailView = () => {
    const timeline = trackingTimeline || [];

    return (
      <ImageBackground
        source={trackingBg}
        style={styles.background}
        resizeMode="cover"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.detailContent,
            {
              paddingTop: insets.top + s(28),
              paddingBottom: insets.bottom + s(108),
            },
          ]}
        >
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => setSelectedCargo(null)}
              style={styles.roundButton}
            >
              <Icon name="arrow-back" size={s(26)} color="#401B69" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.roundButton}>
              <Icon name="notifications-outline" size={s(22)} color="#401B69" />
            </TouchableOpacity>
          </View>

          <Text style={styles.detailTitle}>{t('tracking.detailsTitle')}</Text>
          <Text style={styles.subtitle}>
            {t('tracking.detailsSubtitle', { id: selectedCargo?.id })}
          </Text>

          <View style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <Text style={styles.detailCargoTitle} numberOfLines={1}>
                #{selectedCargo?.id} -{' '}
                {selectedCargo?.cargo_description || t('tracking.shipment')}
              </Text>
              <View style={styles.invoiceBadge}>
                <Text style={styles.invoiceText}>
                  {selectedCargo?.invoice?.invoice_number ||
                    t('tracking.noInvoice')}
                </Text>
              </View>
            </View>

            {loadingDetails ? (
              <ActivityIndicator
                size="small"
                color="#401B69"
                style={styles.detailLoader}
              />
            ) : (
              timeline.map((item, index) => (
                <View
                  key={`${item.label}-${index}`}
                  style={styles.timelineItem}
                >
                  <View style={styles.dateContainer}>
                    <Text style={styles.dateText}>
                      {item.isCompleted ? item.date : '--'}
                    </Text>
                  </View>
                  <View style={styles.indicatorContainer}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: item.isCompleted
                            ? item.color
                            : COLORS.border,
                        },
                      ]}
                    />
                    {index !== timeline.length - 1 && (
                      <View style={styles.line} />
                    )}
                  </View>
                  <View style={styles.statusContainer}>
                    <View style={styles.statusHeader}>
                      <Icon
                        name={item.icon}
                        size={s(18)}
                        color={item.isCompleted ? item.color : COLORS.textMuted}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: item.isCompleted
                              ? item.color
                              : COLORS.textMuted,
                          },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </View>
                    <Text style={styles.locationText}>
                      {item.location ||
                        (item.isCompleted
                          ? t('tracking.updatedSuccessfully')
                          : t('tracking.pendingStep'))}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </ImageBackground>
    );
  };

  return (
    <GuestGate message={t('tracking.guestGateMessage')}>
      <View style={styles.container}>
        {selectedCargo ? renderDetailView() : renderListView()}
      </View>
    </GuestGate>
  );
};

export default TrackingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F4FD',
  },
  background: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: PAGE_PADDING,
  },
  detailContent: {
    paddingHorizontal: PAGE_PADDING,
  },
  topBar: {
    width: CONTENT_WIDTH,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: s(12),
  },
  roundButton: {
    width: s(40),
    height: s(40),
    borderRadius: s(20),
    backgroundColor: 'rgba(255,255,255,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    width: CONTENT_WIDTH,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  titlePurple: {
    color: '#401B69',
    fontSize: fs(21, 20),
    fontWeight: '800',
  },
  titleGold: {
    color: '#EDA101',
    fontSize: fs(21, 20),
    fontWeight: '800',
  },
  subtitle: {
    width: CONTENT_WIDTH,
    color: '#401B69',
    fontSize: fs(10, 9),
    fontWeight: '500',
    marginTop: s(3),
    marginBottom: s(14),
  },
  searchBox: {
    width: CONTENT_WIDTH,
    height: s(43),
    borderRadius: s(20),
    backgroundColor: 'rgba(145,104,185,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: s(17),
    paddingRight: s(8),
    marginBottom: s(16),
  },
  searchInput: {
    flex: 1,
    color: '#401B69',
    fontSize: fs(14, 11),
    paddingVertical: 0,
    marginLeft: s(11),
  },
  tuneButton: {
    width: s(30),
    height: s(30),
    borderRadius: s(15),
    backgroundColor: 'rgba(255,255,255,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    paddingBottom: s(15),
  },
  filterChip: {
    height: s(38),
    minWidth: s(85),
    borderRadius: s(15),
    backgroundColor: 'rgba(145,104,185,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: s(12),
    paddingRight: s(6),
    marginRight: s(8),
  },
  filterChipActive: {
    minWidth: s(128),
    backgroundColor: '#370D7E',
    shadowColor: '#DAC5F2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 4,
  },
  filterText: {
    color: '#7E70AA',
    fontSize: fs(10, 9),
    marginLeft: s(5),
  },
  filterTextActive: {
    color: COLORS.white,
  },
  countBubble: {
    minWidth: s(16),
    height: s(16),
    borderRadius: s(8),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: s(4),
    marginLeft: s(7),
  },
  countText: {
    color: '#401B69',
    fontSize: fs(7, 7),
    fontWeight: '700',
  },
  centerContainer: {
    width: CONTENT_WIDTH,
    minHeight: s(280),
    alignItems: 'center',
    justifyContent: 'center',
  },
  shipmentCard: {
    width: CONTENT_WIDTH,
    height: s(145),
    borderRadius: s(15),
    backgroundColor: 'rgba(255,255,255,0.45)',
    overflow: 'hidden',
    marginBottom: s(8),
    paddingLeft: s(11),
    paddingTop: s(13),
    flexDirection: 'row',
  },
  cardCurve: {
    position: 'absolute',
    right: -s(32),
    bottom: -s(42),
    width: s(150),
    height: s(140),
    opacity: 0.95,
  },
  shipmentIconBg: {
    width: s(55),
    height: s(55),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: s(12),
  },
  shipmentContent: {
    flex: 1,
    minWidth: 0,
    paddingRight: s(16),
  },
  shipmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: s(12),
  },
  shipmentTitle: {
    flex: 1,
    color: '#111111',
    fontSize: fs(15, 12),
    fontWeight: '700',
    paddingRight: s(7),
  },
  invoiceBadge: {
    minWidth: s(89),
    height: s(23),
    borderRadius: s(12),
    backgroundColor: 'rgba(64,15,120,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: s(9),
  },
  invoiceText: {
    color: '#4C11B5',
    fontSize: fs(10, 8),
    fontWeight: '700',
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: s(14),
  },
  routeText: {
    flex: 1,
    color: '#8F8F8F',
    fontSize: fs(10, 8),
    marginLeft: s(9),
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -s(2),
  },
  statusPill: {
    height: s(21),
    minWidth: s(83),
    borderRadius: s(11),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: s(9),
  },
  statusPillText: {
    fontSize: fs(10, 8),
    marginLeft: s(4),
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackButtonText: {
    color: '#501A9F',
    fontSize: fs(13, 10),
    fontWeight: '700',
    marginRight: s(5),
  },
  floatingArrow: {
    position: 'absolute',
    right: s(16),
    bottom: s(51),
    width: s(30),
    height: s(30),
    borderRadius: s(15),
    backgroundColor: 'rgba(145,104,185,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    width: CONTENT_WIDTH,
    minHeight: s(280),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: s(28),
  },
  emptyIcon: {
    width: s(96),
    height: s(96),
    borderRadius: s(48),
    backgroundColor: 'rgba(145,104,185,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: s(16),
  },
  emptyTitle: {
    color: '#401B69',
    fontSize: fs(18, 15),
    fontWeight: '800',
  },
  emptyDesc: {
    color: '#7E70AA',
    fontSize: fs(13, 11),
    textAlign: 'center',
    marginTop: s(8),
    lineHeight: fs(19, 16),
  },
  detailTitle: {
    width: CONTENT_WIDTH,
    color: '#401B69',
    fontSize: fs(30, 24),
    fontWeight: '800',
  },
  detailCard: {
    width: CONTENT_WIDTH,
    borderRadius: s(18),
    backgroundColor: 'rgba(255,255,255,0.58)',
    padding: s(18),
    shadowColor: '#9168B9',
    shadowOffset: { width: 0, height: s(4) },
    shadowOpacity: 0.22,
    shadowRadius: s(10),
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: s(20),
  },
  detailCargoTitle: {
    flex: 1,
    color: '#111111',
    fontSize: fs(16, 13),
    fontWeight: '800',
    paddingRight: s(10),
  },
  detailLoader: {
    marginVertical: s(24),
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: s(72),
  },
  dateContainer: {
    width: s(76),
    paddingTop: s(4),
  },
  dateText: {
    color: '#7E70AA',
    fontSize: fs(10, 8),
    fontWeight: '700',
  },
  indicatorContainer: {
    width: s(28),
    alignItems: 'center',
  },
  dot: {
    width: s(14),
    height: s(14),
    borderRadius: s(7),
    zIndex: 1,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: 'rgba(64,27,105,0.18)',
    marginVertical: -s(4),
  },
  statusContainer: {
    flex: 1,
    paddingLeft: s(10),
    paddingBottom: s(20),
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: fs(14, 11),
    fontWeight: '800',
    marginLeft: s(8),
  },
  locationText: {
    color: '#8F8F8F',
    fontSize: fs(12, 10),
    marginTop: s(4),
    lineHeight: fs(17, 14),
  },
  clearSearchButton: {
    width: s(28),
    height: s(28),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: s(4),
  },
});
