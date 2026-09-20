import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { SHIPMENT_HISTORY } from '../constants/dummyData';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';

const HistoryScreen = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter by tracking ID
  const filteredData = SHIPMENT_HISTORY.filter((item) =>
    item.trackId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderHistoryItem = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.idSection}>
          <Icon name="cube-outline" size={20} color={COLORS.primary} />
          <Text style={styles.trackId}>{item.trackId}</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.routeText}>{item.route}</Text>
        <Text style={styles.dateText}>{item.date}</Text>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.priceLabel}>{t('history.totalCost')}</Text>
        <Text style={styles.priceValue}>{item.price}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header + Search */}
      <View style={styles.topSection}>
        <Text style={styles.title}>{t('history.title')}</Text>
        <SearchBar
          placeholder={t('history.searchPlaceholder')}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={renderHistoryItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="file-tray-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>{t('history.emptyText')}</Text>
          </View>
        }
      />
    </View>
  );
};

export default HistoryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  topSection: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingTop: 40,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  title: { fontSize: FONTS.title, fontWeight: 'bold', color: COLORS.accent, marginBottom: SPACING.md },
  listContent: { padding: SPACING.md },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOW,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.sm,
  },
  idSection: { flexDirection: 'row', alignItems: 'center' },
  trackId: { marginLeft: 8, fontSize: FONTS.medium, fontWeight: 'bold', color: COLORS.primary },
  cardBody: { marginVertical: SPACING.md },
  routeText: { fontSize: FONTS.md, color: COLORS.text, fontWeight: '500' },
  dateText: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
  },
  priceLabel: { fontSize: 13, color: COLORS.textLight },
  priceValue: { fontSize: FONTS.md, fontWeight: 'bold', color: COLORS.primary },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: COLORS.textPlaceholder, marginTop: SPACING.sm, fontSize: FONTS.medium },
});