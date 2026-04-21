import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import SearchBar from '../components/SearchBar';
import { API_URL } from '@env';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RatesScreen = () => {
  const [activeTab, setActiveTab] = useState('air');
  const [searchQuery, setSearchQuery] = useState('');
  const [rates, setRates] = useState([]);

  // Filter logic for search
  const filteredData = rates.filter((item) =>
    item.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useFocusEffect(
    useCallback(() => {
      fetchRates();
    }, [])
  );

  const fetchRates = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/unit_price/list_unit_price`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRates(response.data?.unit_prices || []);
    } catch (err) {
      console.log('Error fetching rates:', err);
    }
  };

  const renderRateItem = ({ item }) => {
    // Generate a short country code from the country name
    const countryCode = item.country
      ? item.country.substring(0, 3).toUpperCase()
      : '???';
    const price = activeTab === 'air' ? item.air_price : item.sea_price;

    return (
      <View style={styles.rateCard}>
        <View style={styles.cardLeft}>
          <View style={styles.flagPlaceholder}>
            <Text style={styles.flagText}>{countryCode}</Text>
          </View>
          <View>
            <Text style={styles.countryName}>{item.country}</Text>
            <Text style={styles.deliveryTime}>
              <Icon name="cube-outline" size={12} /> {activeTab === 'air' ? 'Air Freight' : 'Sea Freight'}
            </Text>
          </View>
        </View>

        <View style={styles.cardRight}>
          <Text style={styles.priceLabel}>Per Kg</Text>
          <Text style={styles.priceValue}>
            SAR {price != null ? Number(price).toFixed(2) : '—'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shipping Rates</Text>

        {/* Custom Tab Switcher */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'air' && styles.activeTab]}
            onPress={() => setActiveTab('air')}
          >
            <Icon name="airplane" size={18} color={activeTab === 'air' ? COLORS.primary : COLORS.white} />
            <Text style={[styles.tabText, activeTab === 'air' && styles.activeTabText]}>Air Cargo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'sea' && styles.activeTab]}
            onPress={() => setActiveTab('sea')}
          >
            <Icon name="boat" size={18} color={activeTab === 'sea' ? COLORS.primary : COLORS.white} />
            <Text style={[styles.tabText, activeTab === 'sea' && styles.activeTabText]}>Sea Cargo</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <SearchBar
          placeholder="Search country..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Rates List */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderRateItem}
        contentContainerStyle={styles.listPadding}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No rates found for this country.</Text>
        }
      />

      {/* Disclaimer */}
      <View style={styles.footer}>
        <Icon name="information-circle-outline" size={16} color={COLORS.textLight} />
        <Text style={styles.footerText}>Prices are subject to fuel surcharges and taxes.</Text>
      </View>
    </View>
  );
};

export default RatesScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingTop: 50,
    paddingBottom: SPACING.xl,
    borderBottomLeftRadius: RADIUS.xxl + 5,
    borderBottomRightRadius: RADIUS.xxl + 5,
  },
  headerTitle: { fontSize: FONTS.hero, fontWeight: 'bold', color: COLORS.accent, marginBottom: SPACING.lg },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.md,
    padding: 5,
    marginBottom: SPACING.lg,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm + 2,
  },
  activeTab: { backgroundColor: COLORS.accent },
  tabText: { color: COLORS.white, marginLeft: 8, fontWeight: '600' },
  activeTabText: { color: COLORS.primary },
  listPadding: { padding: SPACING.lg },
  rateCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    ...SHADOW,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center' },
  flagPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  flagText: { fontWeight: 'bold', fontSize: FONTS.small, color: COLORS.primary },
  countryName: { fontSize: FONTS.medium, fontWeight: 'bold', color: COLORS.text },
  deliveryTime: { fontSize: FONTS.small, color: COLORS.textMuted, marginTop: 2 },
  cardRight: { alignItems: 'flex-end' },
  priceLabel: { fontSize: 10, color: COLORS.textPlaceholder, textTransform: 'uppercase' },
  priceValue: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
  footer: { padding: SPACING.md, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { fontSize: FONTS.small, color: COLORS.textLight, marginLeft: 5 },
  emptyText: { textAlign: 'center', marginTop: 50, color: COLORS.textPlaceholder },
});