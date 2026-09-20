import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Dimensions,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useFocusEffect, useNavigation } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { useTranslation } from 'react-i18next';

import { COLORS } from '../constants/theme';
import { useAlert } from '../context/AlertContext';
import GuestGate from '../components/GuestGate';

/* ============================================================
   RESPONSIVE SCALING — identical to TrackingScreen
   ============================================================ */

const { width } = Dimensions.get('window');

const DESIGN_WIDTH = 440;

const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);

const fs = (value, min = 9) => Math.max(s(value), min);

const CONTENT_WIDTH = Math.min(width - s(32), s(409));

/* ============================================================
   SAME BACKGROUND AS TRACKING SCREEN
   ============================================================ */

const requestsBg = require('../assets/figma_tracking/tracking_bg.png');

/* ============================================================
   STATUS CONFIG
   ============================================================ */

const STATUS_META = {
  Pending: {
    labelKey: 'statuses.pending',
    color: '#CD911A',
    bg: 'rgba(255,194,0,0.22)',
    icon: 'time',
  },

  Processing: {
    labelKey: 'statuses.processing',
    color: '#CD911A',
    bg: 'rgba(255,194,0,0.22)',
    icon: 'cube-outline',
  },

  Accepted: {
    labelKey: 'statuses.accepted',
    color: '#57C7C7',
    bg: 'rgba(0,255,242,0.22)',
    icon: 'airplane',
  },

  Invoice_Created: {
    labelKey: 'statuses.invoiceCreated',
    color: '#13624F',
    bg: 'rgba(33,141,115,0.20)',
    icon: 'checkmark-circle-outline',
  },

  Completed: {
    labelKey: 'statuses.completed',
    color: '#6421B5',
    bg: 'rgba(100,33,181,0.14)',
    icon: 'checkmark-done-circle-outline',
  },

  Canceled: {
    labelKey: 'statuses.canceled',
    color: '#C70039',
    bg: 'rgba(255,100,120,0.18)',
    icon: 'close-circle-outline',
  },
};

/* ============================================================
   STATUS NORMALIZER
   ============================================================ */

const resolveStatus = (status = '') => {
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

/* ============================================================
   COMPONENT
   ============================================================ */

const MyRequestsScreen = () => {
  const { t } = useTranslation();
  const { showAlert } = useAlert();

  const navigation = useNavigation();

  const [requests, setRequests] = useState([]);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Only the VERY FIRST load blocks the screen. Subsequent
  // focus-triggered refreshes happen quietly in the background
  // so returning to this screen never feels like a fresh reload.
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const hasLoadedOnce = useRef(false);

  /* ==========================================================
     FETCH REQUESTS
     ========================================================== */

  const fetchRequests = useCallback(async () => {
    try {
      if (!hasLoadedOnce.current) {
        setInitialLoading(true);
      } else {
        setRefreshing(true);
      }

      const token = await AsyncStorage.getItem('token');

      if (!token) {
        setIsAuthenticated(false);
        setAuthChecked(true);
        setRequests([]);
        return;
      }

      setIsAuthenticated(true);
      setAuthChecked(true);

      const response = await axios.get(`${API_URL}/api/mobile/requests/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setRequests(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log('Fetch requests error:', error);

      // Only interrupt with an alert on the very first load —
      // a silent background refresh failing shouldn't pop a
      // dialog over whatever the user is currently looking at.
      if (!hasLoadedOnce.current) {
        showAlert({
          title: t('myRequests.errors.loadFailedTitle'),
          message: t('myRequests.errors.loadFailedMessage'),
          type: 'error',
        });
      }
    } finally {
      hasLoadedOnce.current = true;
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [showAlert]);

  /* ==========================================================
     REFRESH WHEN SCREEN OPENS
     ========================================================== */

  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, [fetchRequests]),
  );

  /* ==========================================================
     STATUS PILL
     ========================================================== */

  const renderStatusPill = status => {
    const state = resolveStatus(status);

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

  const getPaymentStatusColor = status => {
    const value = String(status || '').toLowerCase();

    if (
      value.includes('paid') ||
      value.includes('approved') ||
      value.includes('completed')
    ) {
      return '#13624F';
    }

    if (value.includes('pending') || value.includes('awaiting')) {
      return '#CD911A';
    }

    if (
      value.includes('failed') ||
      value.includes('rejected') ||
      value.includes('cancel')
    ) {
      return '#C70039';
    }

    return '#6421B5';
  };

  const getPaymentStatusIcon = status => {
    const value = String(status || '').toLowerCase();

    if (
      value.includes('paid') ||
      value.includes('approved') ||
      value.includes('completed')
    ) {
      return 'checkmark-circle';
    }

    if (value.includes('pending') || value.includes('awaiting')) {
      return 'time';
    }

    if (
      value.includes('failed') ||
      value.includes('rejected') ||
      value.includes('cancel')
    ) {
      return 'close-circle';
    }

    return 'information-circle';
  };

  const getPaymentStatusStyle = status => {
    const value = String(status || '').toLowerCase();

    if (
      value.includes('paid') ||
      value.includes('approved') ||
      value.includes('completed')
    ) {
      return {
        backgroundColor: 'rgba(33,141,115,0.18)',
      };
    }

    if (value.includes('pending') || value.includes('awaiting')) {
      return {
        backgroundColor: 'rgba(255,194,0,0.20)',
      };
    }

    if (
      value.includes('failed') ||
      value.includes('rejected') ||
      value.includes('cancel')
    ) {
      return {
        backgroundColor: 'rgba(255,100,120,0.18)',
      };
    }

    return {
      backgroundColor: 'rgba(100,33,181,0.14)',
    };
  };

  /* ==========================================================
     REQUEST CARD
     ========================================================== */

  const renderRequestCard = item => {
    const invoice = item?.invoice;

    const isPendingPayment = invoice?.status === 'Pending Payment' && !!invoice;

    return (
      <View key={String(item.id)} style={styles.requestCard}>
        {/* ====================================================
            TOP ROW
        ==================================================== */}

        <View style={styles.cardTopRow}>
          <View style={styles.requestIdWrap}>
            <View style={styles.requestIconCircle}>
              <Icon name="cube-outline" size={s(18)} color="#6421B5" />
            </View>

            <View style={styles.requestIdContent}>
              <Text style={styles.requestIdLabel}>
                {t('myRequests.cargoRequest')}
              </Text>

              <Text style={styles.requestId}>#{item.id}</Text>
            </View>
          </View>

          {renderStatusPill(item?.status || item?.invoice?.status)}
        </View>

        {/* ====================================================
            DATE
        ==================================================== */}

        <View style={styles.dateRow}>
          <Icon name="calendar-outline" size={s(12)} color="#8F8F8F" />

          <Text style={styles.dateText}>
            {item?.created_at
              ? new Date(item.created_at).toLocaleDateString()
              : t('myRequests.dateUnavailable')}
          </Text>
        </View>

        {/* ====================================================
            ROUTE
        ==================================================== */}

        <View style={styles.routeSection}>
          {/* PICKUP */}

          <View style={styles.routeRow}>
            <View style={[styles.routeIcon, styles.pickupIcon]}>
              <Icon name="location" size={s(14)} color="#10B981" />
            </View>

            <View style={styles.routeTextWrap}>
              <Text style={styles.routeLabel}>{t('myRequests.pickup')}</Text>

              <Text style={styles.addressText} numberOfLines={1}>
                {item?.pickup_address ||
                  t('myRequests.pickupAddressUnavailable')}
              </Text>
            </View>
          </View>

          {/* CONNECTING LINE */}

          <View style={styles.routeConnector} />

          {/* DROPOFF */}

          <View style={styles.routeRow}>
            <View style={[styles.routeIcon, styles.dropoffIcon]}>
              <Icon name="flag" size={s(13)} color="#6421B5" />
            </View>

            <View style={styles.routeTextWrap}>
              <Text style={styles.routeLabel}>{t('myRequests.dropoff')}</Text>

              <Text style={styles.addressText} numberOfLines={1}>
                {item?.dropoff_address ||
                  t('myRequests.dropoffAddressUnavailable')}
              </Text>
            </View>
          </View>
        </View>

        {/* ====================================================
            CARGO DESCRIPTION
        ==================================================== */}

        <View style={styles.descriptionBox}>
          <Icon name="document-text-outline" size={s(15)} color="#6421B5" />

          <View style={styles.descriptionContent}>
            <Text style={styles.descriptionLabel}>
              {t('myRequests.cargoDescription')}
            </Text>

            <Text style={styles.descriptionText} numberOfLines={2}>
              {item?.cargo_description || t('myRequests.noCargoDescription')}
            </Text>
          </View>
        </View>

        {/* ====================================================
            INVOICE
        ==================================================== */}

        {invoice && (
          <View style={styles.invoiceSection}>
            {/* Invoice header */}
            <View style={styles.invoiceHeader}>
              <View style={styles.invoiceTitleWrap}>
                <Icon name="receipt-outline" size={s(15)} color="#6421B5" />

                <Text style={styles.invoiceTitle}>
                  {t('myRequests.invoice')}
                </Text>
              </View>

              <View style={styles.invoiceBadge}>
                <Text style={styles.invoiceBadgeText} numberOfLines={1}>
                  {invoice.invoice_number || t('myRequests.noInvoice')}
                </Text>
              </View>
            </View>

            {/* Payment status + Wallet discount */}
            <View style={styles.paymentInfoRow}>
              {/* Payment status */}
              <View style={styles.paymentStatusBlock}>
                <Text style={styles.paymentStatusLabel}>
                  {t('myRequests.paymentStatus')}
                </Text>

                <View
                  style={[
                    styles.paymentStatusPill,
                    getPaymentStatusStyle(invoice?.status),
                  ]}
                >
                  <Icon
                    name={getPaymentStatusIcon(invoice?.status)}
                    size={s(11)}
                    color={getPaymentStatusColor(invoice?.status)}
                  />

                  <Text
                    style={[
                      styles.paymentStatusText,
                      {
                        color: getPaymentStatusColor(invoice?.status),
                      },
                    ]}
                  >
                    {invoice?.status || t('common.unknown')}
                  </Text>
                </View>
              </View>

              {/* Wallet discount */}
              <View style={styles.walletDiscountBlock}>
                <Text style={styles.walletDiscountLabel}>
                  {t('myRequests.walletDiscount')}
                </Text>

                <View style={styles.walletDiscountAmount}>
                  <Text style={styles.walletDiscountCurrency}>ريال</Text>

                  <Text style={styles.walletDiscountValue}>
                    {Number(invoice?.wallet_discount || 0).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Total */}
            <View style={styles.invoiceBottom}>
              <Text style={styles.totalLabel}>
                {t('myRequests.totalAmount')}
              </Text>

              <View style={styles.totalAmountWrap}>
                <Text style={styles.currencySign}>ريال</Text>

                <Text style={styles.totalAmount}>
                  {Number(
                    invoice?.grand_total ??
                      invoice?.invoice_details?.grandTotal ??
                      invoice?.amount ??
                      0,
                  ).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ====================================================
            PAY BUTTON
        ==================================================== */}

        {isPendingPayment && (
          <TouchableOpacity
            style={styles.payButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('Payment', {
                request: item,
              })
            }
          >
            <View style={styles.payButtonLeft}>
              <Icon name="card-outline" size={s(16)} color={COLORS.white} />

              <Text style={styles.payButtonText}>{t('myRequests.payNow')}</Text>
            </View>

            <Icon name="arrow-forward" size={s(16)} color={COLORS.white} />
          </TouchableOpacity>
        )}
      </View>
    );
  };
  if (!authChecked) {
    return (
      <ImageBackground
        source={requestsBg}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#401B69" />
        </View>
      </ImageBackground>
    );
  }

  if (!isAuthenticated) {
    return (
      <GuestGate message={t('profile.guestGateMessage')}>
        <View style={{ flex: 1 }} />
      </GuestGate>
    );
  }

  /* ==========================================================
     INITIAL LOADING (first visit only)
     ========================================================== */

  if (initialLoading) {
    return (
      <GuestGate message={t('profile.guestGateMessage')}>
        <ImageBackground
          source={requestsBg}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.loadingContainer}>
            <View style={styles.loadingGlass}>
              <ActivityIndicator size="large" color="#401B69" />

              <Text style={styles.loadingText}>
                {t('myRequests.loadingRequests')}
              </Text>
            </View>
          </View>
        </ImageBackground>
      </GuestGate>
    );
  }

  /* ==========================================================
     EMPTY STATE
     ========================================================== */

  if (!requests.length) {
    return (
      <GuestGate message={t('profile.guestGateMessage')}>
        <ImageBackground
          source={requestsBg}
          style={styles.background}
          resizeMode="cover"
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.emptyScroll}
          >
            {/* HEADER */}

            <View style={styles.topBar}>
              {refreshing && <ActivityIndicator size="small" color="#401B69" />}
            </View>

            <View style={styles.titleRow}>
              <Text style={styles.titlePurple}>{t('myRequests.title')}</Text>

              <Text style={styles.titleGold}>
                {t('myRequests.titleAccent')}
              </Text>
            </View>

            <Text style={styles.subtitle}>{t('myRequests.subtitle')}</Text>

            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Icon
                  name="document-text-outline"
                  size={s(45)}
                  color="#401B69"
                />
              </View>

              <Text style={styles.emptyTitle}>
                {t('myRequests.noRequestsYet')}
              </Text>

              <Text style={styles.emptyDescription}>
                {t('myRequests.noRequestsDescription')}
              </Text>

              <TouchableOpacity
                style={styles.createButton}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('RequestCargo')}
              >
                <Text style={styles.createButtonText}>
                  {t('myRequests.createRequest')}
                </Text>

                <Icon name="arrow-forward" size={s(16)} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </ScrollView>
        </ImageBackground>
      </GuestGate>
    );
  }

  /* ==========================================================
     MAIN SCREEN
     ========================================================== */

  return (
    <GuestGate message={t('profile.guestGateMessage')}>
      <ImageBackground
        source={requestsBg}
        style={styles.background}
        resizeMode="cover"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* ====================================================
            HEADER
        ==================================================== */}

          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.roundButton}
              activeOpacity={0.8}
            >
              <Icon name="arrow-back" size={s(21)} color="#401B69" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.roundButton}
              activeOpacity={0.8}
              onPress={fetchRequests}
            >
              {refreshing ? (
                <ActivityIndicator size="small" color="#401B69" />
              ) : (
                <Icon name="refresh-outline" size={s(20)} color="#401B69" />
              )}
            </TouchableOpacity>
          </View>

          {/* ====================================================
            TITLE
        ==================================================== */}

          <View style={styles.titleRow}>
            <Text style={styles.titlePurple}>{t('myRequests.title')}</Text>

            <Text style={styles.titleGold}>{t('myRequests.titleAccent')}</Text>
          </View>

          <Text style={styles.subtitle}>{t('myRequests.subtitle')}</Text>

          {/* ====================================================
            REQUEST COUNT
        ==================================================== */}

          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Icon name="documents-outline" size={s(20)} color="#6421B5" />
            </View>

            <View style={styles.summaryTextWrap}>
              <Text style={styles.summaryTitle}>
                {t('myRequests.yourCargoRequests')}
              </Text>

              <Text style={styles.summarySubtitle}>
                {t('myRequests.requestsSubmitted', { count: requests.length })}
              </Text>
            </View>

            <View style={styles.summaryCount}>
              <Text style={styles.summaryCountText}>{requests.length}</Text>
            </View>
          </View>

          {/* ====================================================
            REQUEST LIST
        ==================================================== */}

          <View style={styles.requestsList}>
            {requests.map(renderRequestCard)}
          </View>

          <View style={styles.bottomSpace} />
        </ScrollView>
      </ImageBackground>
    </GuestGate>
  );
};

export default MyRequestsScreen;

/* ==============================================================
   STYLES
   ============================================================== */

const styles = StyleSheet.create({
  /* ============================================================
     BASE
     ============================================================
     NOTE: no backgroundOverlay here — TrackingScreen doesn't use
     one either. That extra white layer plus higher-opacity card
     fills below were what washed the whole screen out to white.
     ============================================================ */
  container: {
    flex: 1,
    backgroundColor: '#F5F4FD',
  },
  background: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: Math.max((width - CONTENT_WIDTH) / 2, s(16)),

    paddingTop: s(28),

    paddingBottom: s(110),
  },

  /* ============================================================
     HEADER
     ============================================================ */

  topBar: {
    width: CONTENT_WIDTH,

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    marginVertical: s(30),
  },

  roundButton: {
    width: s(40),

    height: s(40),

    borderRadius: s(20),

    backgroundColor: 'rgba(255,255,255,0.55)',

    alignItems: 'center',

    justifyContent: 'center',

    shadowColor: '#9168B9',

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.08,

    shadowRadius: 5,
  },

  /* ============================================================
     TITLE — sizes match TrackingScreen exactly
     ============================================================ */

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

  /* ============================================================
     SUMMARY GLASS CARD — opacity lowered to match Tracking's
     translucent card treatment (was 0.58/border 0.75)
     ============================================================ */

  summaryCard: {
    width: CONTENT_WIDTH,

    minHeight: s(64),

    borderRadius: s(15),

    backgroundColor: 'rgba(255,255,255,0.45)',

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: s(10),

    marginBottom: s(12),

    shadowColor: '#9168B9',

    shadowOffset: {
      width: 0,
      height: s(4),
    },

    shadowOpacity: 0.18,

    shadowRadius: s(9),
  },

  summaryIcon: {
    width: s(40),

    height: s(40),

    borderRadius: s(13),

    backgroundColor: 'rgba(145,104,185,0.18)',

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: s(9),
  },

  summaryTextWrap: {
    flex: 1,

    minWidth: 0,
  },

  summaryTitle: {
    color: '#401B69',

    fontSize: fs(12, 10),

    fontWeight: '800',
  },

  summarySubtitle: {
    color: '#8F8F8F',

    fontSize: fs(8, 7),

    marginTop: s(2),
  },

  summaryCount: {
    minWidth: s(31),

    height: s(31),

    borderRadius: s(15.5),

    backgroundColor: '#370D7E',

    alignItems: 'center',

    justifyContent: 'center',
  },

  summaryCountText: {
    color: COLORS.white,

    fontSize: fs(11, 9),

    fontWeight: '800',
  },

  /* ============================================================
     REQUEST LIST
     ============================================================ */

  requestsList: {
    width: CONTENT_WIDTH,
  },

  /* ============================================================
     REQUEST CARD — border radius + opacity now match
     TrackingScreen's shipmentCard (s(15), 0.45, no white border)
     ============================================================ */

  requestCard: {
    width: CONTENT_WIDTH,

    borderRadius: s(15),

    backgroundColor: 'rgba(255,255,255,0.45)',

    padding: s(12),

    marginBottom: s(9),

    shadowColor: '#9168B9',

    shadowOffset: {
      width: 0,
      height: s(4),
    },

    shadowOpacity: 0.19,

    shadowRadius: s(10),
  },

  /* ============================================================
     CARD TOP
     ============================================================ */

  cardTopRow: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: s(7),
  },

  requestIdWrap: {
    flexDirection: 'row',

    alignItems: 'center',

    flex: 1,

    minWidth: 0,
  },

  requestIconCircle: {
    width: s(38),

    height: s(38),

    borderRadius: s(12),

    backgroundColor: 'rgba(145,104,185,0.17)',

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: s(8),
  },

  requestIdContent: {
    flex: 1,

    minWidth: 0,
  },

  requestIdLabel: {
    color: '#8F8F8F',

    fontSize: fs(7.5, 7),

    fontWeight: '600',

    marginBottom: s(1),
  },

  requestId: {
    color: '#111111',

    fontSize: fs(15, 12),

    fontWeight: '800',
  },

  /* ============================================================
     STATUS — sizes match TrackingScreen's statusPill exactly
     ============================================================ */

  statusPill: {
    height: s(21),

    minWidth: s(83),

    borderRadius: s(11),

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    paddingHorizontal: s(9),

    marginLeft: s(6),
  },

  statusPillText: {
    fontSize: fs(10, 8),

    fontWeight: '700',

    marginLeft: s(4),
  },

  /* ============================================================
     DATE
     ============================================================ */

  dateRow: {
    flexDirection: 'row',

    alignItems: 'center',

    marginLeft: s(46),

    marginBottom: s(10),
  },

  dateText: {
    color: '#8F8F8F',

    fontSize: fs(8, 7),

    marginLeft: s(5),
  },

  /* ============================================================
     ROUTE — mirrors TrackingScreen's routeRow proportions
     ============================================================ */

  routeSection: {
    backgroundColor: 'rgba(247,244,252,0.5)',

    borderRadius: s(12),

    paddingHorizontal: s(8),

    paddingVertical: s(8),
  },

  routeRow: {
    flexDirection: 'row',

    alignItems: 'center',

    minHeight: s(35),
  },

  routeIcon: {
    width: s(30),

    height: s(30),

    borderRadius: s(10),

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: s(8),
  },

  pickupIcon: {
    backgroundColor: 'rgba(16,185,129,0.10)',
  },

  dropoffIcon: {
    backgroundColor: 'rgba(100,33,181,0.10)',
  },

  routeTextWrap: {
    flex: 1,

    minWidth: 0,
  },

  routeLabel: {
    color: '#8F8F8F',

    fontSize: fs(7, 6),

    fontWeight: '600',

    marginBottom: s(1),
  },

  addressText: {
    color: '#3F3549',

    fontSize: fs(10, 8),

    fontWeight: '600',
  },

  routeConnector: {
    width: 1,

    height: s(9),

    backgroundColor: 'rgba(64,27,105,0.16)',

    marginLeft: s(14),

    marginVertical: s(1),
  },

  /* ============================================================
     DESCRIPTION
     ============================================================ */

  descriptionBox: {
    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: 'rgba(255,255,255,0.30)',

    borderRadius: s(11),

    padding: s(8),

    marginTop: s(8),
  },

  descriptionContent: {
    flex: 1,

    minWidth: 0,

    marginLeft: s(7),
  },

  descriptionLabel: {
    color: '#8F8F8F',

    fontSize: fs(7, 6),

    fontWeight: '600',

    marginBottom: s(2),
  },

  descriptionText: {
    color: '#51455D',

    fontSize: fs(9, 8),

    lineHeight: fs(13, 11),
  },

  /* ============================================================
     INVOICE — badge text now matches TrackingScreen's
     invoiceText size (was fs(7.5,7), now fs(10,8))
     ============================================================ */

  invoiceSection: {
    marginTop: s(8),

    paddingTop: s(8),

    borderTopWidth: 1,

    borderTopColor: 'rgba(64,27,105,0.10)',
  },

  invoiceHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',
  },

  invoiceTitleWrap: {
    flexDirection: 'row',

    alignItems: 'center',
  },

  invoiceTitle: {
    color: '#401B69',

    fontSize: fs(9, 8),

    fontWeight: '800',

    marginLeft: s(5),
  },

  invoiceBadge: {
    height: s(23),

    borderRadius: s(12),

    backgroundColor: 'rgba(64,15,120,0.2)',

    justifyContent: 'center',

    paddingHorizontal: s(9),

    maxWidth: s(150),
  },

  invoiceBadgeText: {
    color: '#4C11B5',

    fontSize: fs(10, 8),

    fontWeight: '700',
  },

  invoiceBottom: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginTop: s(7),
  },

  totalLabel: {
    color: '#8F8F8F',

    fontSize: fs(8, 7),
  },

  totalAmountWrap: {
    flexDirection: 'row',

    alignItems: 'baseline',
  },

  currencySign: {
    color: '#13624F',

    fontSize: fs(11, 9),

    fontWeight: '800',

    marginRight: s(3),
  },

  totalAmount: {
    color: '#13624F',

    fontSize: fs(15, 12),

    fontWeight: '800',
  },

  /* ============================================================
     PAY BUTTON
     ============================================================ */

  payButton: {
    height: s(36),

    borderRadius: s(10),

    backgroundColor: '#6421B5',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    paddingHorizontal: s(12),

    marginTop: s(9),

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,
      height: s(3),
    },

    shadowOpacity: 0.25,

    shadowRadius: s(6),
  },

  payButtonLeft: {
    flexDirection: 'row',

    alignItems: 'center',
  },

  payButtonText: {
    color: COLORS.white,

    fontSize: fs(9, 8),

    fontWeight: '800',

    marginLeft: s(6),
  },

  /* ============================================================
     EMPTY — sizes now match TrackingScreen's emptyIcon (s(96)
     vs the old s(86)) and emptyTitle/emptyDesc font scale
     ============================================================ */

  emptyScroll: {
    flexGrow: 1,

    paddingHorizontal: Math.max((width - CONTENT_WIDTH) / 2, s(16)),

    paddingTop: s(28),

    paddingBottom: s(80),
  },

  emptyCard: {
    width: CONTENT_WIDTH,

    minHeight: s(280),

    borderRadius: s(15),

    backgroundColor: 'rgba(255,255,255,0.45)',

    alignItems: 'center',

    justifyContent: 'center',

    paddingHorizontal: s(28),

    shadowColor: '#9168B9',

    shadowOffset: {
      width: 0,
      height: s(5),
    },

    shadowOpacity: 0.18,

    shadowRadius: s(10),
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

  emptyDescription: {
    color: '#7E70AA',

    fontSize: fs(13, 11),

    textAlign: 'center',

    marginTop: s(8),

    lineHeight: fs(19, 16),

    marginBottom: s(17),
  },

  createButton: {
    height: s(38),

    borderRadius: s(10),

    backgroundColor: '#6421B5',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    paddingHorizontal: s(16),

    shadowColor: '#6421B5',

    shadowOffset: {
      width: 0,

      height: s(3),
    },

    shadowOpacity: 0.24,

    shadowRadius: s(6),
  },

  createButtonText: {
    color: COLORS.white,

    fontSize: fs(9, 8),

    fontWeight: '800',

    marginRight: s(6),
  },

  /* ============================================================
     LOADING — only shown on first-ever load now
     ============================================================ */

  loadingContainer: {
    flex: 1,

    alignItems: 'center',

    justifyContent: 'center',
  },

  loadingGlass: {
    minWidth: s(170),

    minHeight: s(110),

    borderRadius: s(18),

    backgroundColor: 'rgba(255,255,255,0.5)',

    alignItems: 'center',

    justifyContent: 'center',

    shadowColor: '#9168B9',

    shadowOffset: {
      width: 0,

      height: s(4),
    },

    shadowOpacity: 0.18,

    shadowRadius: s(9),
  },

  loadingText: {
    color: '#401B69',

    fontSize: fs(9, 8),

    fontWeight: '700',

    marginTop: s(9),
  },

  bottomSpace: {
    height: s(30),
  },
  paymentInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    marginTop: s(7),
    paddingTop: s(7),

    borderTopWidth: 1,
    borderTopColor: 'rgba(64,27,105,0.07)',
  },

  paymentStatusBlock: {
    flex: 1,
    minWidth: 0,
  },

  paymentStatusLabel: {
    color: '#8F8F8F',
    fontSize: fs(8, 7),
    fontWeight: '600',
    marginBottom: s(4),
  },

  paymentStatusPill: {
    alignSelf: 'flex-start',

    minHeight: s(23),

    borderRadius: s(12),

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: s(8),
  },

  paymentStatusText: {
    fontSize: fs(8.5, 7),
    fontWeight: '800',
    marginLeft: s(4),
  },

  walletDiscountBlock: {
    alignItems: 'flex-end',
    marginLeft: s(10),
  },

  walletDiscountLabel: {
    color: '#8F8F8F',
    fontSize: fs(8, 7),
    fontWeight: '600',
    marginBottom: s(4),
  },

  walletDiscountAmount: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  walletDiscountCurrency: {
    color: '#13624F',
    fontSize: fs(9, 8),
    fontWeight: '800',
    marginRight: s(2),
  },

  walletDiscountValue: {
    color: '#13624F',
    fontSize: fs(9, 8),
    fontWeight: '800',
  },
});
