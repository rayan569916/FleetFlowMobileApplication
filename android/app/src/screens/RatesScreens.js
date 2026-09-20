import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ImageBackground,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { FONTS, SPACING } from '../constants/theme';
import SearchBar from '../components/SearchBar';
import { API_URL } from '@env';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const backgroundImage = require('../assets/icons/bg-new.png');

const { width } = Dimensions.get('window');

const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);

const CONTENT_WIDTH = Math.min(width - s(24), s(416));

/* =========================================================
   COUNTRY FLAGS
========================================================= */

const getCountryFlag = country => {
  const value = String(country || '')
    .toLowerCase()
    .trim();

  const flags = {
    'saudi arabia': '🇸🇦',
    saudi: '🇸🇦',

    'united arab emirates': '🇦🇪',
    uae: '🇦🇪',

    india: '🇮🇳',

    pakistan: '🇵🇰',

    bangladesh: '🇧🇩',

    philippines: '🇵🇭',

    egypt: '🇪🇬',

    'sri lanka': '🇱🇰',

    nepal: '🇳🇵',

    oman: '🇴🇲',

    qatar: '🇶🇦',

    kuwait: '🇰🇼',

    bahrain: '🇧🇭',

    jordan: '🇯🇴',

    yemen: '🇾🇪',

    'united kingdom': '🇬🇧',
    uk: '🇬🇧',

    'united states': '🇺🇸',
    usa: '🇺🇸',

    canada: '🇨🇦',

    australia: '🇦🇺',

    china: '🇨🇳',

    japan: '🇯🇵',

    malaysia: '🇲🇾',

    singapore: '🇸🇬',

    indonesia: '🇮🇩',

    thailand: '🇹🇭',

    turkey: '🇹🇷',

    italy: '🇮🇹',

    france: '🇫🇷',

    germany: '🇩🇪',

    'south africa': '🇿🇦',

    kenya: '🇰🇪',

    nigeria: '🇳🇬',
  };

  return flags[value] || '🌍';
};

const RatesScreen = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);

  /* =========================================================
     FILTER
  ========================================================= */

  const filteredData = rates.filter(item =>
    String(item.country || '')
      .toLowerCase()
      .includes(searchQuery.toLowerCase()),
  );

  /* =========================================================
     FETCH RATES
  ========================================================= */

  useFocusEffect(
    useCallback(() => {
      fetchRates();
    }, []),
  );

  const fetchRates = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem('token');

      const response = await axios.get(
        `${API_URL}/api/unit_price/list_unit_price`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setRates(response.data?.unit_prices || []);
    } catch (err) {
      console.log('Error fetching rates:', err);
      setRates([]);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     RATE ITEM
  ========================================================= */

  const renderRateItem = ({ item }) => {
    const country = item.country || t('rates.unknownCountry');

    const airPrice = item.air_price;
    const seaPrice = item.sea_price;

    const flag = getCountryFlag(country);

    return (
      <View style={styles.rateCard}>
        {/* ================================================
            COUNTRY NAME
        ================================================= */}

        <Text style={styles.countryName} numberOfLines={1}>
          {country}
        </Text>

        {/* ================================================
            CENTER COUNTRY FLAG
        ================================================= */}

        <View style={styles.flagArea}>
          <View style={styles.flagOuterGlow}>
            <View style={styles.flagCircle}>
              <Text style={styles.flagEmoji}>{flag}</Text>
            </View>
          </View>
        </View>

        {/* ================================================
            PRICES
        ================================================= */}

        <View style={styles.priceContainer}>
          {/* AIR */}
          <View style={styles.priceColumn}>
            <View style={styles.airBadge}>
              <Icon name="airplane" size={s(13)} color="#6421B5" />

              <Text style={styles.airBadgeText}>{t('rates.air')}</Text>
            </View>

            <Text style={styles.perKg}>{t('rates.perKg')}</Text>

            <View style={styles.amountRow}>
              <Text style={styles.currencySign}>ريال</Text>

              <Text style={styles.amount}>
                {airPrice != null ? Number(airPrice).toFixed(2) : '—'}
              </Text>
            </View>
          </View>

          {/* SEA */}
          <View style={styles.priceColumn}>
            <View style={styles.seaBadge}>
              <Icon name="boat" size={s(13)} color="#9A6B00" />

              <Text style={styles.seaBadgeText}>{t('rates.sea')}</Text>
            </View>

            <Text style={styles.perKg}>{t('rates.perKg')}</Text>

            <View style={styles.amountRow}>
              <Text style={styles.currencySign}>ريال</Text>

              <Text style={styles.amount}>
                {seaPrice != null ? Number(seaPrice).toFixed(2) : '—'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  /* =========================================================
     SCREEN
  ========================================================= */

  return (
    <ImageBackground
      source={backgroundImage}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Soft background overlay */}
      <View style={styles.backgroundOverlay} />

      <FlatList
        data={filteredData}
        keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
        renderItem={renderRateItem}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        /* =====================================================
           HEADER
        ===================================================== */

        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{t('rates.headerTitle')}</Text>

            <Text style={styles.headerSubtitle}>
              {t('rates.headerSubtitle')}
            </Text>

            <View style={styles.searchContainer}>
              <SearchBar
                placeholder={t('rates.searchPlaceholder')}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
        }
        /* =====================================================
           EMPTY
        ===================================================== */

        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <ActivityIndicator size="small" color="#6421B5" />
              </View>

              <Text style={styles.emptyTitle}>{t('rates.loadingRates')}</Text>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Icon name="search-outline" size={s(26)} color="#6421B5" />
              </View>

              <Text style={styles.emptyTitle}>{t('rates.noRatesFound')}</Text>

              <Text style={styles.emptySubtitle}>
                {t('rates.noRatesDescription')}
              </Text>
            </View>
          )
        }
        /* =====================================================
           FOOTER
        ===================================================== */

        ListFooterComponent={
          filteredData.length > 0 ? (
            <View style={styles.footer}>
              <View style={styles.footerIcon}>
                <Icon
                  name="information-circle-outline"
                  size={s(16)}
                  color="#6421B5"
                />
              </View>

              <Text style={styles.footerText}>
                {t('rates.footerNote')}
              </Text>
            </View>
          ) : null
        }
      />
    </ImageBackground>
  );
};

export default RatesScreen;

/* ============================================================
   STYLES
============================================================ */

const styles = StyleSheet.create({
  /* ==========================================================
     SCREEN
  ========================================================== */

  container: {
    flex: 1,
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },

  listContent: {
    paddingTop: s(24),
    paddingBottom: s(115),
    paddingHorizontal: s(12),
  },

  columnWrapper: {
    justifyContent: 'space-between',
  },

  /* ==========================================================
     HEADER
  ========================================================== */

  header: {
    width: CONTENT_WIDTH,
    alignSelf: 'center',

    alignItems: 'center',

    paddingTop: s(20),
    paddingBottom: s(16),
  },

  headerTitle: {
    color: '#401B69',

    fontSize: fs(27, 22),

    fontWeight: '900',

    letterSpacing: -0.6,

    textAlign: 'center',
  },

  headerSubtitle: {
    color: '#694F82',

    fontSize: fs(12, 10),

    fontWeight: '500',

    marginTop: s(3),

    textAlign: 'center',
  },

  searchContainer: {
    width: '100%',

    marginTop: s(18),

    borderRadius: s(22),

    overflow: 'hidden',
  },

  /* ==========================================================
     RATE CARD
  ========================================================== */

  rateCard: {
    width: (CONTENT_WIDTH - s(9)) / 2,

    minHeight: s(205),

    marginBottom: s(10),

    paddingTop: s(13),
    paddingBottom: s(11),
    paddingHorizontal: s(8),

    borderRadius: s(22),

    backgroundColor: 'rgba(255,255,255,0.90)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.95)',

    alignItems: 'center',

    overflow: 'hidden',

    shadowColor: '#6C3483',

    shadowOffset: {
      width: 0,
      height: s(7),
    },

    shadowOpacity: 0.18,

    shadowRadius: s(12),

    elevation: 5,
  },

  /* ==========================================================
     COUNTRY
  ========================================================== */

  countryName: {
    width: '100%',

    color: '#21145E',

    fontSize: fs(14, 11),

    fontWeight: '900',

    textAlign: 'center',

    minHeight: s(21),

    paddingHorizontal: s(3),
  },

  /* ==========================================================
     FLAG
  ========================================================== */

  flagArea: {
    height: s(91),

    width: '100%',

    alignItems: 'center',

    justifyContent: 'center',
  },

  flagOuterGlow: {
    width: s(67),
    height: s(67),

    borderRadius: s(34),

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: 'rgba(255,255,255,0.80)',

    shadowColor: '#6C3483',

    shadowOffset: {
      width: 0,
      height: s(8),
    },

    shadowOpacity: 0.22,

    shadowRadius: s(10),

    elevation: 6,
  },

  flagCircle: {
    width: s(61),
    height: s(61),

    borderRadius: s(31),

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#F8F8FA',

    borderWidth: 1,

    borderColor: 'rgba(100,33,181,0.10)',

    overflow: 'hidden',
  },

  flagEmoji: {
    fontSize: s(43),

    includeFontPadding: false,

    textAlign: 'center',
  },

  /* ==========================================================
     PRICE CONTAINER
  ========================================================== */

  priceContainer: {
    width: '100%',

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'flex-start',

    paddingHorizontal: s(1),
  },

  priceColumn: {
    width: '50%',

    alignItems: 'center',
  },

  /* ==========================================================
     AIR BADGE
  ========================================================== */

  airBadge: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    minWidth: s(58),

    height: s(25),

    paddingHorizontal: s(8),

    borderRadius: s(13),

    backgroundColor: 'rgba(111,70,190,0.12)',
  },

  airBadgeText: {
    color: '#6421B5',

    fontSize: fs(10, 8),

    fontWeight: '800',

    marginLeft: s(4),
  },

  /* ==========================================================
     SEA BADGE
  ========================================================== */

  seaBadge: {
    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    minWidth: s(58),

    height: s(25),

    paddingHorizontal: s(8),

    borderRadius: s(13),

    backgroundColor: 'rgba(242,210,27,0.18)',
  },

  seaBadgeText: {
    color: '#916600',

    fontSize: fs(10, 8),

    fontWeight: '800',

    marginLeft: s(4),
  },

  /* ==========================================================
     PER KG
  ========================================================== */

  perKg: {
    color: '#877A99',

    fontSize: fs(9, 8),

    fontWeight: '600',

    marginTop: s(4),
  },

  /* ==========================================================
     PRICE
  ========================================================== */

  amountRow: {
    flexDirection: 'row',

    alignItems: 'baseline',

    marginTop: s(1),
  },

  currencySign: {
    color: '#6421B5',

    fontSize: fs(12, 10),

    fontWeight: '900',

    marginRight: s(2),
  },

  amount: {
    color: '#21145E',

    fontSize: fs(17, 14),

    fontWeight: '900',

    letterSpacing: -0.4,
  },

  /* ==========================================================
     EMPTY
  ========================================================== */

  emptyCard: {
    width: CONTENT_WIDTH,

    alignSelf: 'center',

    minHeight: s(170),

    borderRadius: s(22),

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: 'rgba(255,255,255,0.65)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.85)',

    marginTop: s(5),
  },

  emptyIcon: {
    width: s(52),
    height: s(52),

    borderRadius: s(26),

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: 'rgba(100,33,181,0.10)',

    marginBottom: s(8),
  },

  emptyTitle: {
    color: '#401B69',

    fontSize: fs(14, 12),

    fontWeight: '800',
  },

  emptySubtitle: {
    color: '#8F8F8F',

    fontSize: fs(9, 8),

    marginTop: s(5),

    textAlign: 'center',

    paddingHorizontal: s(30),
  },

  /* ==========================================================
     FOOTER
  ========================================================== */

  footer: {
    width: CONTENT_WIDTH,

    alignSelf: 'center',

    flexDirection: 'row',

    alignItems: 'center',

    marginTop: s(4),

    paddingHorizontal: s(11),

    paddingVertical: s(10),

    borderRadius: s(15),

    backgroundColor: 'rgba(255,255,255,0.50)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.70)',
  },

  footerIcon: {
    width: s(29),
    height: s(29),

    borderRadius: s(15),

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: 'rgba(100,33,181,0.10)',

    marginRight: s(7),
  },

  footerText: {
    flex: 1,

    color: '#7D7185',

    fontSize: fs(8.5, 7),

    lineHeight: s(13),
  },
});
