import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Image,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { SERVICES } from '../constants/dummyData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '@env';
import { useFocusEffect } from '@react-navigation/native';
import AppBackground from '../components/AppBackground';
import { useAlert } from '../context/AlertContext';

const { width } = Dimensions.get('window');

// Resolve relative backend image paths to absolute URLs
const resolveImageUrl = url => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${API_URL}${url}`;
};

// Map country names to their respective emoji flags
const getCountryFlag = countryName => {
  if (!countryName) return '🏳️'; // Fallback
  const lowerName = countryName.toLowerCase();

  if (lowerName.includes('india')) return '🇮🇳';
  if (lowerName.includes('pakistan')) return '🇵🇰';
  if (lowerName.includes('sri lanka')) return '🇱🇰';
  if (lowerName.includes('nepal')) return '🇳🇵';
  if (lowerName.includes('bangladesh')) return '🇧🇩';
  if (lowerName.includes('philippine')) return '🇵🇭';
  if (lowerName.includes('indonesia')) return '🇮🇩';
  if (lowerName.includes('saudi arabia')) return '🇸🇦';
  if (lowerName.includes('uae') || lowerName.includes('emirates')) return '🇦🇪';

  return '🏳️'; // Default fallback flag
};

const HomeScreen = ({ navigation }) => {
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const [activePromoIndex, setActivePromoIndex] = useState(0);
  const promoListRef = useRef(null);

  const [promotions, setPromotions] = useState([]);
  const [ongoingShipments, setOngoingShipments] = useState([]);
  const [specialOffers, setSpecialOffers] = useState([]);
  const [userName, setUserName] = useState('User');
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState('No Location Selected');

  useFocusEffect(
    useCallback(() => {
      fetchHomeData();
    }, []),
  );

  const fetchHomeData = async () => {
    try {
      console.log('Current API URL:', API_URL);
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      // 1. Fetch user profile
      const userRes = await axios.get(
        `${API_URL}/api/mobile/auth_mobile/profile`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setUserName(userRes.data?.name || 'User');
      setUserLocation(
        userRes.data?.location?.address || 'No Location Selected',
      );

      // 2. Fetch Active offers
      const offersRes = await axios.get(
        `${API_URL}/api/mobile/requests/offers`,
      );
      setPromotions(Array.isArray(offersRes.data) ? offersRes.data : []);

      // 3. Fetch My Requests for Ongoing Shipments display
      const requestsRes = await axios.get(`${API_URL}/api/mobile/requests/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Guard: Ensure requestsRes.data is an array
      const rawRequests = Array.isArray(requestsRes.data)
        ? requestsRes.data
        : [];
      const activeShipments = rawRequests.filter(r => {
        if (!r.invoice) return true;
        return r.invoice.cargo_status !== 'Delivered';
      });

      setOngoingShipments(activeShipments);

      // 4. Fetch Special Rates (Unit Prices)
      try {
        const ratesRes = await axios.get(
          `${API_URL}/api/unit_price/list_unit_price`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const rates = Array.isArray(ratesRes.data?.unit_prices)
          ? ratesRes.data.unit_prices
          : [];
        setSpecialOffers(rates);
      } catch (err) {
        console.log('Error fetching rates for offers:', err);
      }
    } catch (error) {
      console.log('Error fetching home data:', error);
      // Don't show alert for network errors during background refresh if URL is bad
      if (error.response || error.request) {
        showAlert({
          title: 'Connection Issue',
          message: 'Could not connect to the server at ' + API_URL,
          type: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto-scroll logic for Promotions
  useEffect(() => {
    if (!promotions || promotions.length === 0) return;
    const timer = setInterval(() => {
      const nextIndex = (activePromoIndex + 1) % promotions.length;
      setActivePromoIndex(nextIndex);
      if (promoListRef.current) {
        promoListRef.current.scrollToIndex({
          index: nextIndex,
          animated: true,
        });
      }
    }, 4000); // 4 seconds interval

    return () => clearInterval(timer);
  }, [activePromoIndex, promotions]);

  const onScroll = event => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = Math.floor(event.nativeEvent.contentOffset.x / slideSize);
    if (index !== activePromoIndex && index >= 0) {
      setActivePromoIndex(index);
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* 1. Integrated Header (Location + User) */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        {/* Top Info Bar */}
        <View style={styles.headerTopBar}>
          <TouchableOpacity
            style={styles.locationContainer}
            onPress={() => navigation.navigate('MapPicker')}
          >
            <View style={styles.locationIconBg}>
              <Icon name="location-sharp" size={18} color={COLORS.accent} />
            </View>
            <View>
              <Text style={styles.locationLabel}>Current Location</Text>
              <Text style={styles.locationCity} numberOfLines={1}>
                {userLocation}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                navigation.navigate('HomeTabs', { screen: 'Wallet' })
              }
            >
              <Icon name="wallet-outline" size={22} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                navigation.navigate('HomeTabs', { screen: 'Notification' })
              }
            >
              <Icon
                name="notifications-outline"
                size={22}
                color={COLORS.white}
              />
              <View style={styles.notifBadge} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={styles.newRequestBtn}
          onPress={() =>
            navigation.navigate('HomeTabs', {
              screen: 'RequestCargo',
              params: { triggerModal: true },
            })
          }
          activeOpacity={0.85}
        >
          <View style={styles.newRequestIconBg}>
            <Icon name="cube-outline" size={22} color={COLORS.secondary} />
          </View>
          <View style={styles.newRequestTextWrap}>
            <Text style={styles.newRequestBtnText}>New Cargo Request</Text>
            <Text style={styles.newRequestSubText}>Tap to get started</Text>
          </View>
          <View style={styles.newRequestArrow}>
            <Icon name="arrow-forward" size={16} color={COLORS.secondary} />
          </View>
        </TouchableOpacity>
        {/* 3. Promotion Carousel (Moving Images & Descriptions) */}
        <View style={styles.promoSection}>
          <Text style={styles.sectionTitle}>Featured Offers</Text>
          {promotions.length > 0 ? (
            <FlatList
              ref={promoListRef}
              data={promotions}
              keyExtractor={(item, idx) =>
                item.id ? item.id.toString() : idx.toString()
              }
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={onScroll}
              scrollEventThrottle={16}
              renderItem={({ item }) => (
                <View style={styles.promoCardWrapper}>
                  <Image
                    source={{ uri: resolveImageUrl(item.image_url) }}
                    style={styles.promoImage}
                  />
                  <View style={styles.promoOverlay}>
                    <Text style={styles.promoTitle}>{item.title}</Text>
                    <Text style={styles.promoDesc}>{item.description}</Text>
                  </View>
                </View>
              )}
            />
          ) : (
            <View
              style={{
                ...styles.promoCardWrapper,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: COLORS.textMuted }}>
                No active offers at the moment.
              </Text>
            </View>
          )}

          {/* Indicators */}
          {promotions.length > 0 && (
            <View style={styles.indicatorContainer}>
              {promotions.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    index === activePromoIndex && styles.indicatorActive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* 3.5 Special Offers Premium Cards */}
        {specialOffers.length > 0 && (
          <View style={styles.offersSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Exclusive Rates</Text>
              <View style={styles.badgePromo}>
                <Text style={styles.badgePromoText}>Offers</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.offersScrollContent}
            >
              {specialOffers.slice(0, 5).map((item, index) => {
                const airPrice = Number(item.air_price || 0);
                const seaPrice = Number(item.sea_price || 0);
                if (airPrice === 0 && seaPrice === 0) return null;

                return (
                  <View
                    key={item.id?.toString() || index.toString()}
                    style={styles.offerRichCard}
                  >
                    <View style={styles.offerCardHeader}>
                      <View style={styles.offerIconBg}>
                        <Text style={styles.flagEmoji}>
                          {getCountryFlag(item.country)}
                        </Text>
                      </View>
                      <Text style={styles.offerCountryName} numberOfLines={1}>
                        {item.country}
                      </Text>
                    </View>

                    <View style={styles.offerPricesContainer}>
                      {airPrice > 0 && (
                        <View style={styles.offerPriceRow}>
                          <View style={styles.offerTypeCol}>
                            <Icon
                              name="airplane"
                              size={14}
                              color={COLORS.textMuted}
                            />
                            <Text style={styles.offerTypeText}>Air</Text>
                          </View>
                          <View style={styles.offerPricerCol}>
                            <Text style={styles.offerOldPrice}>
                              SAR {(airPrice + 2).toFixed(2)}
                            </Text>
                            <View style={styles.offerNewPriceWrapper}>
                              <Text style={styles.offerNewPrice}>
                                SAR {airPrice.toFixed(2)}
                              </Text>
                            </View>
                          </View>
                        </View>
                      )}

                      {seaPrice > 0 && (
                        <View
                          style={[
                            styles.offerPriceRow,
                            airPrice > 0 && styles.offerPriceRowBorder,
                          ]}
                        >
                          <View style={styles.offerTypeCol}>
                            <Icon
                              name="boat"
                              size={14}
                              color={COLORS.textMuted}
                            />
                            <Text style={styles.offerTypeText}>Sea</Text>
                          </View>
                          <View style={styles.offerPricerCol}>
                            <Text style={styles.offerOldPrice}>
                              SAR {(seaPrice + 2).toFixed(2)}
                            </Text>
                            <View style={styles.offerNewPriceWrapper}>
                              <Text style={styles.offerNewPrice}>
                                SAR {seaPrice.toFixed(2)}
                              </Text>
                            </View>
                          </View>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* 4. Ongoing Shipments Horizontal List */}
        <View style={{ marginBottom: SPACING.xl }}>
          <Text style={styles.sectionTitle}>Ongoing Shipments</Text>
          {ongoingShipments.length > 0 ? (
            <FlatList
              data={ongoingShipments}
              keyExtractor={item => item.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <View style={[styles.summaryCard, { width: width * 0.85 }]}>
                  <View style={styles.summaryHeader}>
                    <View style={{ flex: 1, marginRight: 10 }}>
                      <Text style={styles.summaryLabel}>Cargo Request</Text>
                    </View>
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusBadgeText}>
                        {item?.invoice?.cargo_status || 'Pending'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.summaryId} numberOfLines={1}>
                    #{item.id} - {item.cargo_description}
                  </Text>
                  <Text style={styles.summaryId} numberOfLines={1}>
                    {item?.invoice?.invoice_number}
                  </Text>

                  {/* <View style={styles.progressSection}>
                    <View style={styles.progressInfo}>
                      <Text style={styles.progressText}>Shipping Progress</Text>
                      <Text style={styles.progressText}>
                        {item.status === 'Invoice_Created'
                          ? '75%'
                          : item.status === 'Processing'
                          ? '50%'
                          : '10%'}
                      </Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width:
                              item.status === 'Invoice_Created'
                                ? '75%'
                                : item.status === 'Processing'
                                ? '50%'
                                : '10%',
                          },
                        ]}
                      />
                    </View>
                  </View> */}

                  <TouchableOpacity
                    style={styles.detailsBtn}
                    onPress={() =>
                      navigation.navigate('Tracking', { cargoId: item.id })
                    }
                  >
                    <Text style={styles.detailsBtnText}>
                      View Details / Track
                    </Text>
                    <Icon
                      name="chevron-forward"
                      size={16}
                      color={COLORS.white}
                    />
                  </TouchableOpacity>
                </View>
              )}
            />
          ) : (
            <View style={{ paddingHorizontal: SPACING.lg }}>
              <Text
                style={{
                  color: COLORS.textMuted,
                  fontSize: 13,
                  backgroundColor: COLORS.white,
                  padding: 15,
                  borderRadius: 15,
                }}
              >
                You don't have any ongoing shipments.
              </Text>
            </View>
          )}
        </View>

        {/* 5. Quick Actions Grid */}
        <View style={styles.servicesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Our Services</Text>
            <Text style={styles.sectionSubtitle}>
              Choose a service to get started
            </Text>
          </View>

          <View style={styles.grid}>
            {SERVICES.map(service => (
              <ServiceIcon
                key={service.id}
                name={service.name}
                label={service.label}
                onPress={
                  service.screen
                    ? () =>
                        navigation.navigate(
                          service.screen,
                          service.id === 'request'
                            ? { triggerModal: true }
                            : {},
                        )
                    : undefined
                }
              />
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const ServiceIcon = ({ name, label, onPress }) => (
  <TouchableOpacity style={styles.gridItem} onPress={onPress}>
    <View style={styles.iconCircle}>
      <Icon name={name} size={28} color={COLORS.primary} />
    </View>
    <Text style={styles.gridLabel}>{label}</Text>
  </TouchableOpacity>
);

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10, // Extra padding to allow overlap
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  headerTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  locationLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  locationCity: {
    color: COLORS.white,
    fontSize: 8,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  welcomeRow: {
    // Kept for any remaining references, but the CTA is now standalone
  },
  welcomeTextWrap: {
    flex: 1,
    marginRight: 10,
  },
  welcomeText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.72)',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.white,
    marginTop: 3,
  },
  welcomeHint: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
    fontWeight: '500',
  },
  profileCircle: {
    backgroundColor: COLORS.accent,
    width: 52,
    height: 52,
    borderRadius: RADIUS.xl,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW.base,
  },
  searchSection: {
    paddingHorizontal: SPACING.lg,
    marginTop: -25,
    marginBottom: SPACING.lg,
  },
  searchWrapper: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    height: 55,
    ...SHADOW.base,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 12,
    color: COLORS.text,
    fontSize: 15,
  },
  trackBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    marginRight: 6,
  },
  trackBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },

  // New Request Button Styles
  newRequestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.lg,
    marginTop: 16,
    marginBottom: SPACING.lg,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.accent2 + '66',
    shadowColor: COLORS.secondary,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  newRequestIconBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.accent2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: COLORS.accent + '88',
  },
  newRequestTextWrap: {
    flex: 1,
  },
  newRequestBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  newRequestSubText: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  newRequestArrow: {
    width: 34,
    height: 34,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },

  promoSection: {
    marginBottom: SPACING.xl,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginLeft: SPACING.lg,
    marginBottom: SPACING.md,
  },
  promoCardWrapper: {
    width: width - SPACING.lg * 2,
    marginLeft: SPACING.lg,
    marginRight: SPACING.lg / 2,
    height: 180,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    ...SHADOW.base,
  },
  promoImage: { width: '100%', height: '100%' },
  promoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 15,
  },
  promoTitle: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
  promoDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 },

  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.textMuted,
    marginHorizontal: 4,
  },
  indicatorActive: {
    width: 18,
    backgroundColor: COLORS.primary,
  },

  summaryCard: {
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    ...SHADOW.base,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
  summaryId: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusBadgeText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 11 },

  progressSection: { marginTop: 20 },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: { color: COLORS.white, fontSize: 12, opacity: 0.8 },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
  },
  progressBarFill: {
    height: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 4,
  },

  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 10,
    borderRadius: 12,
  },
  detailsBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
    marginRight: 5,
  },

  servicesSection: {
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 20,

    backgroundColor: 'rgba(255,255,255,0.92)',

    borderRadius: 24,

    paddingHorizontal: 18,
    paddingVertical: 20,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.008,
    shadowRadius: 14,

    elevation: 6,
  },

  sectionHeader: {
    marginBottom: 18,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E293B',
  },

  sectionSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748B',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  gridItem: { width: '48%', marginBottom: 15 },
  iconCircle: {
    width: '100%',
    height: 100,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    ...SHADOW.soft,
  },
  gridLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },

  // Premium Offers Slider Styles
  offersSection: { marginBottom: SPACING.xl },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: SPACING.lg,
  },
  badgePromo: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  badgePromoText: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  offersScrollContent: {
    paddingLeft: SPACING.lg,
    paddingRight: SPACING.lg / 2,
    paddingBottom: 10,
  },
  offerRichCard: {
    backgroundColor: COLORS.white,
    width: width * 0.72,
    marginRight: SPACING.md,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.soft,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.15)', // light gold/amber tint border
  },
  offerCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  offerIconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.04)', // subtle background instead of solid color so the flag pops
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  flagEmoji: { fontSize: 20 },
  offerCountryName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  offerPricesContainer: {
    backgroundColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  offerPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  offerPriceRowBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.04)',
    marginTop: 4,
    paddingTop: 8,
  },
  offerTypeCol: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  offerTypeText: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '600',
    marginLeft: 6,
  },
  offerPricerCol: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  offerOldPrice: {
    fontSize: 11,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  offerNewPriceWrapper: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  offerNewPrice: { fontSize: 12, fontWeight: 'bold', color: COLORS.success },
});
