import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  StatusBar,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SPACING, SHADOW } from '../constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {
  getProfileCache,
  setProfileCache,
  getOffersCache,
  setOffersCache,
} from '../utils/cacheUtils';
import { API_URL } from '@env';
import { useFocusEffect } from '@react-navigation/native';
import { useAlert } from '../context/AlertContext';
import { useToast } from '../context/ToastContext';
import LinearGradient from 'react-native-linear-gradient';
import { BlurView } from '@react-native-community/blur';
import serviceCurve from '../assets/icons/service_curve_transparent.png';
import Video from 'react-native-video';
import { useIsFocused } from '@react-navigation/native';
import { getCachedMediaUri } from '../utils/Mediacache';

const { width } = Dimensions.get('window');
const logoImage = require('../assets/icons/app-logo.png');
const backgroundImage = require('../assets/icons/bg-new.png');
const hornImage = require('../assets/icons/horn.png');
const updateCardBackground = require('../assets/icons/update_card_background.png');

const PROMO_CARD_WIDTH = width - SPACING.md * 2;

// BlurView can paint solid black on some Android devices; the tint overlays
// next to each usage already give the glass look, so only blur on iOS.
const GlassBlur = props =>
  Platform.OS === 'android' ? null : <BlurView {...props} />;

// =============================================================
// MEMOIZED PROMO MEDIA — only re-renders when promo.id changes.
// This prevents react-native-video from reloading the video
// every time the parent HomeScreen re-renders (e.g. when
// setOngoingShipments fires with fresh data).
const PromoMedia = memo(
  ({ promo, resolveUrl, onVideoEnd, promoStyles, isFocused }) => {
    const remoteUrl = resolveUrl(
      promo.media_url || promo.image_url || promo.image || promo.banner,
    );

    // Start as null — we do NOT want <Video> ever mounting with the remote URL.
    const [mediaUri, setMediaUri] = React.useState(null);

    React.useEffect(() => {
      let cancelled = false;
      setMediaUri(null); // reset while we resolve this promo's cache

      getCachedMediaUri(remoteUrl, 10 * 60 * 1000).then(uri => {
        if (!cancelled) setMediaUri(uri);
      });

      return () => {
        cancelled = true;
      };
    }, [remoteUrl]);

    const videoSource = React.useMemo(() => ({ uri: mediaUri }), [mediaUri]);

    // Don't mount the player at all until we know the final (cached) URI.
    if (!mediaUri) {
      return <View style={promoStyles.promoImage} />; // blank placeholder, resolves in ms
    }

    if (promo.media_type === 'video') {
      return (
        <Video
          source={videoSource}
          style={promoStyles.promoImage}
          resizeMode="cover"
          useTextureView
          muted={true}
          repeat={false}
          paused={!isFocused}
          controls={false}
          onEnd={onVideoEnd}
          onError={() => onVideoEnd()}
        />
      );
    }

    return (
      <Image
        source={{ uri: mediaUri }}
        style={promoStyles.promoImage}
        resizeMode="cover"
      />
    );
  },
  (prev, next) =>
    prev.promo.id === next.promo.id && prev.isFocused === next.isFocused,
);

const quickActions = [
  {
    id: 'offers',
    labelKey: 'home.quickActions.offers',
    icon: 'megaphone',
  },
  {
    id: 'updates',
    labelKey: 'home.quickActions.updates',
    icon: 'calendar-clear-outline',
  },
  {
    id: 'services',
    labelKey: 'home.quickActions.services',
    icon: 'cube-outline',
  },
  {
    id: 'track',
    labelKey: 'home.quickActions.track',
    icon: 'car-outline',
  },
  {
    id: 'support',
    labelKey: 'home.quickActions.support',
    icon: 'headset-outline',
  },
];

const QUICK_ACTION_GRADIENTS = {
  offers: ['#F2D21B', '#D9A51D', '#7A4A55', '#4C1D95'],

  updates: ['#F2D21B', '#D9A51D', '#7A4A55', '#4C1D95'],

  services: ['#F2D21B', '#D9A51D', '#7A4A55', '#4C1D95'],

  track: ['#F2D21B', '#D9A51D', '#7A4A55', '#4C1D95'],

  support: ['#F2D21B', '#D9A51D', '#7A4A55', '#4C1D95'],
};

const serviceCards = [
  {
    id: 'request',
    titleKey: 'home.services.cargoRequest.title',
    subtitleKey: 'home.services.cargoRequest.subtitle',
    icon: 'cube-outline',
    color: COLORS.primary,
    route: 'RequestCargo',
    params: { triggerModal: true },
  },
  {
    id: 'MyRequests',
    titleKey: 'home.services.myRequests.title',
    subtitleKey: 'home.services.myRequests.subtitle',
    icon: 'car-outline',
    color: COLORS.warning,
    route: 'MyRequests',
  },
  {
    id: 'Payment',
    titleKey: 'home.services.payments.title',
    subtitleKey: 'home.services.payments.subtitle',
    icon: 'card-outline',
    color: COLORS.secondary2,
    route: 'Payment',
  },
  {
    id: 'RatesDetails',
    titleKey: 'home.services.ratesDetails.title',
    subtitleKey: 'home.services.ratesDetails.subtitle',
    icon: 'navigate-outline',
    color: COLORS.accent,
    route: 'RatesDetails',
  },
];

const resolveImageUrl = url => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${API_URL}${url}`;
};

const HomeScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const isFocused = useIsFocused();
  const { showAlert } = useAlert();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const promoListRef = useRef(null);
  const [activePromoIndex, setActivePromoIndex] = useState(0);

  const [promotions, setPromotions] = useState([]);
  const [userLocation, setUserLocation] = useState(t('home.selectLocation'));
  const [loading, setLoading] = useState(true);

  const showComingSoon = title => {
    showAlert({
      title,
      message: t('common.comingSoonMessage'),
      type: 'info',
    });
  };

  // Guests can browse the promotions carousel freely, but every actionable
  // button on this screen requires a logged-in user. Tapping one as a guest
  // shows a toast and drops them onto the Login screen.
  const requireAuth = useCallback(
    async action => {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        showToast(t('common.loginRequiredToast'), 'info');
        navigation.navigate('Login');
        return;
      }
      action();
    },
    [showToast, navigation, t],
  );

  const resolvePromoMediaUrl = useCallback(url => {
    if (!url) {
      return '';
    }

    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    return `${API_URL}${url}`;
  }, []);
  const fetchHomeData = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');

      // Promotions are public — fetch them for guests and logged-in users
      // alike, so the home screen always has something to show.
      const cachedOffers = await getOffersCache();
      // Only update promotions state if we don't already have data loaded,
      // to prevent unnecessary re-renders that cause the Video to remount.
      if (cachedOffers) {
        setPromotions(prev => (prev.length === 0 ? cachedOffers : prev));
      }

      if (!cachedOffers) {
        const offersRes = await axios.get(
          `${API_URL}/api/mobile/requests/offers`,
        );
        const offersData = Array.isArray(offersRes.data) ? offersRes.data : [];
        setPromotions(offersData);
        await setOffersCache(offersData);
      }

      // Everything below (profile/location) needs an authenticated user.
      if (!token) {
        return;
      }

      const cachedProfile = await getProfileCache();
      if (cachedProfile) {
        setUserLocation(prev =>
          prev !== (cachedProfile?.location?.address || t('home.noLocationSelected'))
            ? cachedProfile?.location?.address || t('home.noLocationSelected')
            : prev,
        );
      }

      if (!cachedProfile) {
        const userRes = await axios.get(
          `${API_URL}/api/mobile/auth_mobile/profile`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setUserLocation(
          userRes.data?.location?.address || t('home.noLocationSelected'),
        );
        await setProfileCache(userRes.data);
      }
    } catch (error) {
      console.log('Error fetching home data:', error);
      if (error.response || error.request) {
        showAlert({
          title: t('home.connectionIssueTitle'),
          message: t('home.connectionIssueMessage', { apiUrl: API_URL }),
          type: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  }, [showAlert, t]);

  useFocusEffect(
    useCallback(() => {
      console.log('SCREEN FOCUSED', new Date().toISOString());
      fetchHomeData();
    }, [fetchHomeData]),
  );

  const onPromoScroll = event => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / PROMO_CARD_WIDTH);
    if (index !== activePromoIndex && index >= 0) {
      setActivePromoIndex(index);
    }
  };

  const handlePromoVideoEnd = useCallback(() => {
    setActivePromoIndex(prev => {
      if (promotions.length <= 1) {
        return 0;
      }

      return (prev + 1) % promotions.length;
    });
  }, [promotions.length]);

  // Auto-advance only while this screen is actually visible
  useEffect(() => {
    if (!isFocused) return; // <-- stops the loop while off-screen

    const currentPromo = promotions[activePromoIndex];
    if (!currentPromo) return;
    if (currentPromo.media_type === 'video') return;

    const timer = setTimeout(() => {
      setActivePromoIndex(prev => {
        if (promotions.length <= 1) return 0;
        return (prev + 1) % promotions.length;
      });
    }, 5000);

    return () => clearTimeout(timer);
  }, [activePromoIndex, promotions, isFocused]);

  const handleQuickAction = id => {
    requireAuth(() => {
      if (id === 'track') {
        navigation.navigate('Tracking');
        return;
      }

      if (id === 'support') {
        navigation.navigate('Support');
        return;
      }

      if (id === 'updates') {
        scrollRef.current?.scrollToEnd({ animated: true });
        return;
      }

      if (id === 'services') {
        showComingSoon(t('home.ourServices'));
        return;
      }

      showComingSoon(t('home.specialOffers'));
    });
  };

  const handleServicePress = service => {
    requireAuth(() => {
      if (service.dummy || !service.route) {
        showComingSoon(t(service.titleKey));
        return;
      }

      navigation.navigate(service.route, service.params || {});
    });
  };

  const goToPromo = useCallback(
    direction => {
      if (!promotions || promotions.length === 0) return;
      const nextIndex =
        direction === 'next'
          ? (activePromoIndex + 1) % promotions.length
          : (activePromoIndex - 1 + promotions.length) % promotions.length;
      setActivePromoIndex(nextIndex);
    },
    [activePromoIndex, promotions],
  );

  return (
    <View style={styles.container}>
      <Image source={backgroundImage} style={styles.backgroundImage} />
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />

        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 8 },
          ]}
        >
          <View style={styles.logoWrap}>
            {/* Logo icon */}
            <Image
              source={logoImage}
              style={styles.logoIcon}
              resizeMode="contain"
            />

            {/* Brand text */}
            <View style={styles.brandTextWrap}>
              <Text style={styles.captainText}>{t('home.brand.captain')}</Text>

              <View style={styles.cargoRow}>
                <View style={styles.cargoLine} />

                <Text style={styles.cargoText}>{t('home.brand.cargo')}</Text>

                <View style={styles.cargoLine} />
              </View>

              <Text style={styles.tagline}>{t('home.brand.tagline')}</Text>
            </View>
          </View>

          <View style={styles.topControlsRow}>
            {/* ==============================
      LOCATION
      ============================== */}
            <TouchableOpacity
              style={styles.locationPill}
              onPress={() => requireAuth(() => navigation.navigate('MapPicker'))}
              activeOpacity={0.85}
            >
              <GlassBlur
                style={StyleSheet.absoluteFill}
                blurType="light"
                blurAmount={12}
                reducedTransparencyFallbackColor="rgba(220,205,235,0.88)"
              />

              <View style={styles.glassTint} />

              <Icon name="location-outline" size={15} color={COLORS.primary} />

              <View style={styles.locationTextWrap}>
                <Text style={styles.locationLabel}>{t('home.currentLocation')}</Text>

                <Text style={styles.locationCity} numberOfLines={1}>
                  {userLocation}
                </Text>
              </View>

              <Icon name="chevron-down" size={13} color={COLORS.primary} />
            </TouchableOpacity>

            {/* ==============================
      WALLET
      ============================== */}
            <TouchableOpacity
              style={styles.topIconButton}
              onPress={() => requireAuth(() => navigation.navigate('Wallet'))}
              activeOpacity={0.85}
            >
              <GlassBlur
                style={StyleSheet.absoluteFill}
                blurType="light"
                blurAmount={12}
                reducedTransparencyFallbackColor="rgba(255,255,255,0.78)"
              />

              <View style={styles.glassTintLight} />

              <Icon name="wallet-outline" size={18} color={COLORS.primary} />
            </TouchableOpacity>

            {/* ==============================
                NOTIFICATIONS
                ============================== */}
            <TouchableOpacity
              style={styles.topIconButton}
              onPress={() => requireAuth(() => navigation.navigate('Notification'))}
              activeOpacity={0.85}
            >
              <GlassBlur
                style={StyleSheet.absoluteFill}
                blurType="light"
                blurAmount={12}
                reducedTransparencyFallbackColor="rgba(255,255,255,0.78)"
              />

              <View style={styles.glassTintLight} />

              <Icon
                name="notifications-outline"
                size={18}
                color={COLORS.primary}
              />

              <View style={styles.notifBadge} />
            </TouchableOpacity>

            {/* Language */}
            <TouchableOpacity
              style={styles.topIconButton}
              onPress={() => navigation.navigate('Language')}
              activeOpacity={0.85}
            >
              <GlassBlur
                style={StyleSheet.absoluteFill}
                blurType="light"
                blurAmount={12}
                reducedTransparencyFallbackColor="rgba(255,255,255,0.78)"
              />

              <View style={styles.glassTintLight} />

              <Icon
                name="language-outline"
                size={18}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.quickActionsCard}>
            {quickActions.map(action => {
              const isOffers = action.id === 'offers';

              return (
                <TouchableOpacity
                  key={action.id}
                  style={styles.quickActionItem}
                  onPress={() => handleQuickAction(action.id)}
                  activeOpacity={0.8}
                >
                  {/* GRADIENT OUTER RING */}
                  <LinearGradient
                    colors={['#F2D21B', '#D9A51D', '#8A5360', '#4C1D95']}
                    locations={[0, 0.28, 0.62, 1]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={[
                      styles.quickActionIconShell,
                      isOffers && styles.quickActionShellOffers,
                    ]}
                  >
                    {/* WHITE GAP */}
                    <View style={styles.quickActionGap}>
                      {/* ICON CIRCLE */}
                      <View
                        style={[
                          styles.quickActionIcon,

                          action.id === 'offers' &&
                            styles.quickActionIconOffers,

                          action.id === 'updates' &&
                            styles.quickActionIconUpdates,

                          action.id === 'services' &&
                            styles.quickActionIconServices,

                          action.id === 'track' && styles.quickActionIconTrack,

                          action.id === 'support' &&
                            styles.quickActionIconSupport,
                        ]}
                      >
                        <Icon
                          name={action.icon}
                          size={19}
                          color={isOffers ? COLORS.white : COLORS.secondary}
                        />
                      </View>
                    </View>
                  </LinearGradient>

                  {/* LABEL */}
                  <Text style={styles.quickActionLabel} numberOfLines={2}>
                    {t(action.labelKey)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.promoSection}>
            {loading && promotions.length === 0 ? (
              <View style={[styles.promoCard, styles.emptyPromoCard]}>
                <ActivityIndicator color={COLORS.primary} />
              </View>
            ) : promotions.length > 0 ? (
              <>
                {/* ===================================== */}
                {/* FIXED PROMOTION CARD */}
                {/* ===================================== */}

                <View
                  style={[
                    styles.promoCard,
                    {
                      marginHorizontal: SPACING.md,
                    },
                  ]}
                >
                  {/* Render video or image — memoized so the Video
                      component stays mounted through parent re-renders */}
                  {(() => {
                    const activePromo = promotions[activePromoIndex];
                    if (!activePromo) return null;
                    return (
                      <PromoMedia
                        key={`promo-${activePromo.id}`}
                        promo={activePromo}
                        resolveUrl={resolvePromoMediaUrl}
                        onVideoEnd={handlePromoVideoEnd}
                        promoStyles={styles}
                        isFocused={isFocused} // <-- new prop
                      />
                    );
                  })()}

                  {/* =================================== */}
                  {/* MANUAL NAVIGATION */}
                  {/* =================================== */}

                  <View style={styles.promoTapZones} pointerEvents="box-none">
                    <TouchableOpacity
                      style={styles.promoTapLeft}
                      activeOpacity={1}
                      onPress={() => goToPromo('prev')}
                    />

                    <TouchableOpacity
                      style={styles.promoTapRight}
                      activeOpacity={1}
                      onPress={() => goToPromo('next')}
                    />
                  </View>
                </View>

                {/* ===================================== */}
                {/* INDICATORS */}
                {/* ===================================== */}

                <View style={styles.indicatorContainer}>
                  {promotions.map((offer, index) => (
                    <TouchableOpacity
                      key={offer.id || index}
                      onPress={() => setActivePromoIndex(index)}
                      style={[
                        styles.indicator,
                        index === activePromoIndex && styles.indicatorActive,
                      ]}
                    />
                  ))}
                </View>
              </>
            ) : (
              <View style={[styles.promoCard, styles.emptyPromoCard]}>
                <Text style={styles.emptyPromoText}>
                  {t('home.noActiveOffers')}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.servicesHeader}>
            <Text style={styles.sectionTitle}>{t('home.ourServices')}</Text>

            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => requireAuth(() => showComingSoon(t('home.allServices')))}
              activeOpacity={0.8}
            >
              <Text style={styles.viewAllText}>{t('home.viewAll')}</Text>

              <Icon name="arrow-forward" size={12} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.servicesGrid}>
            {serviceCards.map((service, index) => {
              const isYellow = index % 2 === 1;

              return (
                <TouchableOpacity
                  key={service.id}
                  style={styles.serviceCard}
                  onPress={() => handleServicePress(service)}
                  activeOpacity={0.86}
                >
                  {/* DECORATIVE PNG */}

                  <Image
                    source={serviceCurve}
                    style={styles.serviceCurve}
                    resizeMode="stretch"
                    pointerEvents="none"
                  />

                  {/* CONTENT */}

                  <View style={styles.serviceContent}>
                    {/* ICON */}

                    <View style={styles.serviceIconWrapper}>
                      <LinearGradient
                        colors={
                          isYellow
                            ? ['#FFD21F', '#F2B900']
                            : ['#7D2BCB', '#4C1D95']
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.serviceIconCircle}
                      >
                        <Icon
                          name={service.icon}
                          size={19}
                          color={COLORS.white}
                        />
                      </LinearGradient>
                    </View>

                    {/* TITLE */}

                    <Text style={styles.serviceTitle} numberOfLines={2}>
                      {t(service.titleKey)}
                    </Text>

                    {/* DESCRIPTION */}

                    <Text style={styles.serviceSubtitle} numberOfLines={3}>
                      {t(service.subtitleKey)}
                    </Text>

                    {/* ARROW */}

                    <View
                      style={[
                        styles.serviceArrow,
                        {
                          backgroundColor: isYellow
                            ? COLORS.primary
                            : COLORS.accent,
                        },
                      ]}
                    >
                      <Icon
                        name="arrow-forward"
                        size={10}
                        color={isYellow ? COLORS.white : COLORS.primary}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.updateCard}
            onPress={() => requireAuth(() => showComingSoon(t('home.updateCard.title')))}
            activeOpacity={0.86}
          >
            {/* =========================================
      1. BACKGROUND IMAGE
      ========================================= */}

            <Image
              source={updateCardBackground}
              style={styles.updateBackgroundImage}
              resizeMode="stretch"
              pointerEvents="none"
            />

            {/* =========================================
      2. HORN IMAGE
      ========================================= */}

            <Image
              source={hornImage}
              style={styles.updateHornImage}
              resizeMode="contain"
              pointerEvents="none"
            />

            {/* =========================================
      3. CONTENT
      ========================================= */}

            <View style={styles.updateContent}>
              <Text style={styles.updateTitle}>{t('home.updateCard.title')}</Text>

              <Text style={styles.updateSubtitle} numberOfLines={2}>
                {t('home.updateCard.description')}
              </Text>
            </View>

            {/* =========================================
      4. ARROW
      ========================================= */}

            <View style={styles.updateArrow}>
              <Icon name="arrow-forward" size={16} color={COLORS.primary} />
            </View>
          </TouchableOpacity>

          {/* <View style={styles.shipmentsSection}>
            <Text style={styles.sectionTitle}>Ongoing Shipments</Text>
            {ongoingShipments.length > 0 ? (
              <FlatList
                data={ongoingShipments}
                keyExtractor={item => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.shipmentListContent}
                renderItem={({ item }) => (
                  <View style={styles.shipmentCard}>
                    <View style={styles.shipmentHeader}>
                      <Text style={styles.shipmentLabel}>Cargo Request</Text>
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>
                          {item?.invoice?.cargo_status || 'Pending'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.shipmentId} numberOfLines={1}>
                      #{item.id} - {item.cargo_description}
                    </Text>
                    {!!item?.invoice?.invoice_number && (
                      <Text style={styles.invoiceText} numberOfLines={1}>
                        {item.invoice.invoice_number}
                      </Text>
                    )}
                    <TouchableOpacity
                      style={styles.detailsBtn}
                      onPress={() =>
                        navigation.navigate('Tracking', { cargoId: item.id })
                      }
                      activeOpacity={0.85}
                    >
                      <Text style={styles.detailsBtnText}>View Details</Text>
                      <Icon
                        name="chevron-forward"
                        size={15}
                        color={COLORS.white}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              />
            ) : (
              <View style={styles.emptyShipmentsCard}>
                <Text style={styles.emptyShipmentsText}>
                  You don't have any ongoing shipments.
                </Text>
              </View>
            )}
          </View> */}
        </ScrollView>
      </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  scrollContent: {
    paddingBottom: 108,
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: 5,
  },

  logoIcon: {
    width: 48,
    height: 48,
    alignItems: 'right',
  },

  brandTextWrap: {
    alignItems: 'left',
    justifyContent: 'center',

    marginLeft: 3,
  },

  captainText: {
    color: COLORS.primary,

    fontSize: 22,
    lineHeight: 23,

    fontWeight: '900',

    letterSpacing: 1.2,
  },

  cargoRow: {
    flexDirection: 'row',
    alignItems: 'center',

    marginTop: -1,
  },

  cargoLine: {
    width: 15,
    height: 1,

    backgroundColor: COLORS.accent,

    marginHorizontal: 4,
  },

  cargoText: {
    color: COLORS.accent,

    fontSize: 15,
    lineHeight: 17,

    fontWeight: '800',

    letterSpacing: 1.5,
  },

  tagline: {
    marginTop: 3,

    color: COLORS.secondary,

    fontSize: 5.5,
    lineHeight: 7,

    fontWeight: '700',

    letterSpacing: 1.1,
  },
  topControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: SPACING.md,

    gap: 7,

    marginTop: 3,
  },
  locationPill: {
    flex: 1,

    height: 42,

    borderRadius: 12,

    overflow: 'hidden',

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 10,

    /*
     * Very subtle glass border
     */
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',

    /*
     * Soft glass shadow
     */
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  glassTint: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor: 'rgba(190, 166, 214, 0.32)',
  },
  locationTextWrap: {
    flex: 1,

    marginHorizontal: 6,

    justifyContent: 'center',
  },
  locationLabel: {
    fontSize: 7,

    lineHeight: 9,

    color: 'rgba(255,255,255,0.85)',

    fontWeight: '600',

    letterSpacing: 0.2,
  },
  locationCity: {
    fontSize: 10,

    lineHeight: 13,

    color: COLORS.secondary,

    fontWeight: '800',
  },
  topIconButton: {
    width: 38,
    height: 38,

    borderRadius: 11,

    overflow: 'hidden',

    alignItems: 'center',
    justifyContent: 'center',

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.70)',

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,


  },
  glassTintLight: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor: 'rgba(255,255,255,0.38)',
  },
  notifBadge: {
    position: 'absolute',

    top: 7,
    right: 7,

    width: 6,
    height: 6,

    borderRadius: 3,

    backgroundColor: COLORS.danger,

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },

  promoSection: {
    marginTop: 14,
    minHeight: 200,
  },
  promoCard: {
    width: PROMO_CARD_WIDTH,
    height: 200,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
    ...SHADOW.base,
  },
  promoTapZones: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  promoTapLeft: {
    flex: 1,
  },
  promoTapRight: {
    flex: 1,
  },
  promoImage: {
    width: '100%',
    height: '100%',
  },
  promoOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
  },
  promoEyebrow: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  promoTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  promoDesc: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  emptyPromoCard: {
    marginHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPromoText: {
    color: COLORS.textLight,
    fontSize: 13,
    fontWeight: '600',
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(108,52,131,0.24)',
    marginHorizontal: 3,
  },
  indicatorActive: {
    width: 20,
    backgroundColor: COLORS.primary,
  },

  updateCard: {
    marginHorizontal: SPACING.md,
    marginTop: 14,

    height: 75,

    borderRadius: 18,

    overflow: 'hidden',

    position: 'relative',

    backgroundColor: '#E9E1FF',

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',

    shadowColor: COLORS.primary,

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.12,
    shadowRadius: 8,

    elevation: 4,
  },
  updateTitle: {
    color: COLORS.primary,

    fontSize: 16,
    lineHeight: 19,

    fontWeight: '900',

    marginBottom: 4,
  },
  updateContent: {
    position: 'relative',

    zIndex: 3,

    flex: 1,

    justifyContent: 'center',

    paddingLeft: 96,
    paddingRight: 48,
  },
  updateBackgroundImage: {
    position: 'absolute',

    left: 0,
    top: 0,
    right: 0,
    bottom: 0,

    width: '100%',
    height: '100%',

    zIndex: 0,
  },
  updateHornImage: {
    position: 'absolute',

    left: -8,
    bottom: -14,

    width: 105,
    height: 105,

    zIndex: 2,
  },
  updateCardBackground: {
    position: 'absolute',

    left: 0,
    top: 0,

    width: '100%',
    height: '100%',
  },
  updateGlow: {
    position: 'absolute',

    width: 150,
    height: 150,

    borderRadius: 75,

    left: -55,
    top: -25,

    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  updateHorn: {
    position: 'absolute',

    left: -8,
    bottom: -12,

    width: 105,
    height: 105,

    zIndex: 2,
  },
  hornImage: {
    width: 78,
    height: 68,
    marginLeft: -4,
    resizeMode: 'contain',
  },
  updateTextWrap: {
    flex: 1,
    marginLeft: -2,
  },
  updateSubtitle: {
    color: '#625477',

    fontSize: 8.5,
    lineHeight: 11,

    fontWeight: '600',

    maxWidth: '100%',
  },
  updateArrow: {
    position: 'absolute',

    right: 12,
    bottom: 20,

    width: 30,
    height: 30,

    borderRadius: 15,

    backgroundColor: COLORS.white,

    alignItems: 'center',
    justifyContent: 'center',

    zIndex: 4,

    shadowColor: COLORS.primary,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.15,
    shadowRadius: 4,

    elevation: 3,
  },
  shipmentsSection: {
    marginTop: 18,
  },
  shipmentListContent: {
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
    paddingTop: 10,
  },
  shipmentCard: {
    width: width * 0.82,
    marginRight: SPACING.md,
    borderRadius: 18,
    padding: SPACING.md,
    backgroundColor: COLORS.primary,
    ...SHADOW.base,
  },
  shipmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shipmentLabel: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
    fontWeight: '800',
  },
  statusBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '900',
  },
  shipmentId: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '900',
  },
  invoiceText: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    marginTop: 3,
    fontWeight: '600',
  },
  detailsBtn: {
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 14,
  },
  detailsBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '900',
    marginRight: 4,
  },
  emptyShipmentsCard: {
    marginHorizontal: SPACING.md,
    marginTop: 10,
    padding: SPACING.md,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    ...SHADOW.soft,
  },
  emptyShipmentsText: {
    color: COLORS.textLight,
    fontSize: 12,
    fontWeight: '700',
  },

  quickActionsCard: {
    marginHorizontal: 14,
    marginTop: 16,
    paddingHorizontal: 0,
    paddingVertical: 0,

    backgroundColor: 'transparent',

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  quickActionItem: {
    width: '19%',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  /* =========================================
   OUTER GRADIENT RING
   ========================================= */

  quickActionIconShell: {
    width: 62,
    height: 62,

    borderRadius: 31,

    alignItems: 'center',
    justifyContent: 'center',

    /*
     * Small padding = thin gradient ring
     */
    padding: 2,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 4,

    elevation: 3,
  },

  /* =========================================
   GAP BETWEEN RING AND ICON
   ========================================= */

  quickActionGap: {
    width: 56,
    height: 56,

    borderRadius: 28,

    backgroundColor: COLORS.white,

    alignItems: 'center',
    justifyContent: 'center',

    /*
     * This creates the visible white gap
     * between gradient and icon circle.
     */
    padding: 3,
  },

  /* =========================================
   INNER ICON CIRCLE
   ========================================= */

  quickActionIcon: {
    width: 50,
    height: 50,

    borderRadius: 25,

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: COLORS.white,

    borderWidth: 1,
    borderColor: 'rgba(76, 29, 149, 0.10)',
  },

  /* =========================================
   LABEL
   ========================================= */

  quickActionLabel: {
    marginTop: 6,

    width: 66,
    minHeight: 22,

    color: COLORS.secondary,

    fontSize: 9,
    lineHeight: 11,

    textAlign: 'center',

    fontWeight: '800',
  },

  /* =========================================
   SPECIAL OFFERS
   ========================================= */

  quickActionShellOffers: {
    shadowColor: COLORS.accent,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.35,
    shadowRadius: 6,

    elevation: 5,
  },

  quickActionIconOffers: {
    backgroundColor: COLORS.primary,

    borderWidth: 1,
    borderColor: COLORS.accent,
  },

  /* =========================================
   UPDATES
   ========================================= */

  quickActionIconUpdates: {
    backgroundColor: COLORS.white,

    borderWidth: 1,
    borderColor: '#E2D8D2',
  },

  /* =========================================
   SERVICES
   ========================================= */

  quickActionIconServices: {
    backgroundColor: COLORS.white,

    borderWidth: 1,
    borderColor: '#D2BBDD',
  },

  /* =========================================
   TRACK
   ========================================= */

  quickActionIconTrack: {
    backgroundColor: COLORS.white,

    borderWidth: 1,
    borderColor: '#E2D8D2',
  },

  /* =========================================
   SUPPORT
   ========================================= */

  quickActionIconSupport: {
    backgroundColor: COLORS.white,

    borderWidth: 1,
    borderColor: '#D2BBDD',
  },

  /* =========================================
   SERVICES HEADER
   ========================================= */

  servicesHeader: {
    marginTop: 12,
    marginHorizontal: SPACING.md,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    fontSize: 17,
    color: COLORS.primary,
    fontWeight: '900',
  },

  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  viewAllText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '800',
  },

  /* =========================================
   SERVICES GRID
   ========================================= */

  servicesGrid: {
    marginHorizontal: SPACING.md,
    marginTop: 8,

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
  },

  /* =========================================
   SERVICE CARD
   ========================================= */

  serviceCard: {
    width: '23.5%',
    height: 115,

    borderRadius: 11,

    backgroundColor: COLORS.white,

    overflow: 'hidden',

    borderWidth: 1,
    borderColor: 'rgba(108,52,131,0.06)',

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,

    elevation: 3,

    position: 'relative',
  },

  /* =========================================
   ICON WRAPPER
   ========================================= */

  serviceIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: 5,
  },

  serviceIconCircle: {
    width: 39,
    height: 39,

    borderRadius: 19.5,

    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    marginTop: 2,

    elevation: 3,
  },

  /* =========================================
   SERVICE TITLE
   ========================================= */

  serviceTitle: {
    color: COLORS.secondary,

    fontSize: 8.5,
    lineHeight: 10,

    fontWeight: '900',

    textAlign: 'center',

    marginTop: 1,
  },

  /* =========================================
   SERVICE DESCRIPTION
   ========================================= */

  serviceSubtitle: {
    color: '#786985',

    fontSize: 6.5,
    lineHeight: 8.5,
    textAlign: 'center',
    margin: 3,
  },

  /* =========================================
   ARROW BUTTON
   ========================================= */

  serviceArrow: {
    position: 'absolute',

    right: 6,
    bottom: 6,

    width: 18,
    height: 18,

    borderRadius: 9,

    alignItems: 'center',
    justifyContent: 'center',

    zIndex: 3,
  },

  /* =========================================
   DECORATIVE BOTTOM SHAPE
   ========================================= */

  serviceBottomDecoration: {
    position: 'absolute',

    left: -13,
    bottom: -18,

    width: 43,
    height: 43,

    borderRadius: 22,

    backgroundColor: COLORS.primary,

    opacity: 0.95,
  },

  serviceBottomDecorationYellow: {
    position: 'absolute',

    left: -17,
    bottom: -24,

    width: 45,
    height: 45,

    borderRadius: 23,

    backgroundColor: COLORS.accent,

    opacity: 0.95,
  },
  serviceDecorationContainer: {
    position: 'absolute',

    left: -2,
    bottom: -3,

    width: 85,
    height: 58,

    zIndex: 0,
  },

  serviceDecorationSvg: {
    position: 'absolute',

    left: 0,
    bottom: 0,
  },
  serviceCurve: {
    position: 'absolute',

    left: -6,
    bottom: -10,

    width: 82,
    height: 57,

    zIndex: 0,
  },
  serviceContent: {
    position: 'relative',

    flex: 1,

    zIndex: 2,
  },
});
