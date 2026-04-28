import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '@env';
import AppBackground from '../components/AppBackground';

const { width } = Dimensions.get('window');

// Dummy transactions for a premium look
// const RECENT_TRANSACTIONS = [
//   { id: '1', title: 'Cargo Shipment #1204', date: '2 hours ago', amount: '-450.00', type: 'debit', icon: 'cube-outline' },
//   { id: '2', title: 'Wallet Top Up', date: 'Yesterday', amount: '+1000.00', type: 'credit', icon: 'add-circle-outline' },
//   { id: '3', title: 'Cargo Shipment #1198', date: '3 days ago', amount: '-120.00', type: 'debit', icon: 'cube-outline' },
//   { id: '4', title: 'Refund #9022', date: 'Oct 12', amount: '+45.00', type: 'credit', icon: 'refresh-circle-outline' },
// ];
const RECENT_TRANSACTIONS = [];
const WalletScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [userData, setUserData] = useState({ name: 'User', balance: '0.00' });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/mobile/auth_mobile/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserData({
          name: res.data?.name || 'User',
          balance: res.data?.wallet_balance ? parseFloat(res.data.wallet_balance).toFixed(2) : '0.00'
      });
    } catch (err) {
      console.log('Error fetching user data for wallet', err);
    }
  };

  const renderTransaction = ({ item }) => (
    <View style={styles.transactionItem}>
      <View style={[styles.transactionIconBg, { backgroundColor: item.type === 'credit' ? COLORS.success + '15' : COLORS.primary + '15' }]}>
        <Icon name={item.icon} size={22} color={item.type === 'credit' ? COLORS.success : COLORS.primary} />
      </View>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionTitle}>{item.title}</Text>
        <Text style={styles.transactionDate}>{item.date}</Text>
      </View>
      <Text style={[styles.transactionAmount, { color: item.type === 'credit' ? COLORS.success : COLORS.text }]}>
        {item.amount}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <AppBackground />
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Icon name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Wallet</Text>
            <TouchableOpacity style={styles.notifBtn}>
                <Icon name="notifications-outline" size={24} color={COLORS.white} />
            </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        {/* The Premium Virtual Card */}
        <View style={styles.cardContainer}>
          <View style={styles.cardBg}>
            {/* Background Decorations */}
            <View style={styles.cardGraphic1} />
            <View style={styles.cardGraphic2} />
            <View style={styles.cardGraphic3} />
            
            <View style={styles.cardHeader}>
                <View>
                    <View style={styles.cardBrandRow}>
                        <Icon name="medal" size={12} color={COLORS.accent} />
                        <Text style={styles.cardBrandText}>PREMIUM MEMBER</Text>
                    </View>
                    <Text style={styles.cardLabel}>Available Balance</Text>
                    <View style={styles.balanceContainer}>
                        <Text style={styles.currencyCode}>SAR</Text>
                        <Text style={styles.balanceAmount}>{parseFloat(userData.balance).toLocaleString()}</Text>
                    </View>
                </View>
                <Icon name="wifi-outline" size={28} color="rgba(255,255,255,0.7)" style={{ transform: [{ rotate: '90deg' }] }} />
            </View>
            
            <View style={styles.cardFooter}>
                <View>
                    <Text style={styles.cardFooterLabel}>Card Holder</Text>
                    <Text style={styles.cardFooterValue}>{userData.name.toUpperCase()}</Text>
                </View>
                <View style={styles.cardChipContainer}>
                    <View style={styles.cardChip} />
                    <View style={styles.cardLogo}>
                        <View style={[styles.logoCircle, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
                        <View style={[styles.logoCircle, { backgroundColor: COLORS.accent + '88', marginLeft: -10 }]} />
                    </View>
                </View>
            </View>
          </View>
        </View>

        {/* Improved Action Buttons */}
        <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn}>
                <View style={styles.actionIconBg}>
                    <Icon name="add" size={28} color={COLORS.primary} />
                </View>
                <Text style={styles.actionBtnText}>Top Up</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
                <View style={styles.actionIconBg}>
                    <Icon name="send-outline" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.actionBtnText}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
                <View style={styles.actionIconBg}>
                    <Icon name="receipt-outline" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.actionBtnText}>History</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
                <View style={styles.actionIconBg}>
                    <Icon name="ellipsis-horizontal" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.actionBtnText}>More</Text>
            </TouchableOpacity>
        </View>

        {/* Transaction History Section */}
        <View style={styles.transactionsSection}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Activity</Text>
                <TouchableOpacity>
                    <Text style={styles.seeAllText}>View All</Text>
                </TouchableOpacity>
            </View>
            
            <View style={styles.transactionsList}>
                {RECENT_TRANSACTIONS.map((item) => (
                    <View key={item.id}>
                        {renderTransaction({ item })}
                    </View>
                ))}
                {RECENT_TRANSACTIONS.length === 0 && <Text style={styles.noTransactions}>No transactions yet</Text>}
            </View>
        </View>

      </ScrollView>
    </View>
  );
};

export default WalletScreen;

const styles = StyleSheet.create({
  container: { flex: 1, },
  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingBottom: 20,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 20, fontWeight: 'bold' },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  notifBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-end' },
  
  scrollContent: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl, marginTop: 25 },
  
  cardContainer: {
    width: '100%',
    height: 210,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.glow,
    marginBottom: SPACING.xl,
  },
  cardBg: {
    flex: 1,
    backgroundColor: '#2D1437', // Deep Elegant Magenta/Purple
    padding: SPACING.xl,
    justifyContent: 'space-between',
  },
  cardGraphic1: {
      position: 'absolute',
      width: 240, height: 240,
      borderRadius: 120,
      backgroundColor: 'rgba(255,255,255,0.03)',
      top: -60, right: -60,
  },
  cardGraphic2: {
      position: 'absolute',
      width: 180, height: 180,
      borderRadius: 90,
      backgroundColor: 'rgba(255,255,255,0.05)',
      bottom: -40, left: -50,
  },
  cardGraphic3: {
      position: 'absolute',
      width: 300, height: 300,
      borderRadius: 150,
      backgroundColor: COLORS.accent + '08', // Low opacity yellow flare
      top: -100, left: -100,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardBrandRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 5 },
  cardBrandText: { color: COLORS.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.5, textShadowColor: 'rgba(0,0,0,0.3)', textShadowRadius: 2 },
  cardLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  
  balanceContainer: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 4 },
  currencyCode: { color: COLORS.accent, fontSize: 18, fontWeight: 'bold', marginTop: 8, marginRight: 6 },
  balanceAmount: { color: COLORS.white, fontSize: 40, fontWeight: 'bold' },
  
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardFooterLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10, textTransform: 'uppercase', marginBottom: 4, letterSpacing: 0.5 },
  cardFooterValue: { color: COLORS.white, fontSize: 15, fontWeight: '700', letterSpacing: 1.5 },
  cardChipContainer: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  cardChip: { 
      width: 38, height: 28, 
      backgroundColor: COLORS.accent,
      borderRadius: 5,
      opacity: 0.9,
      ...SHADOW.soft,
  },
  cardLogo: { flexDirection: 'row', marginBottom: -5 },
  logoCircle: { width: 30, height: 30, borderRadius: 15 },
  
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.xl, paddingHorizontal: 5 },
  actionBtn: { alignItems: 'center' },
  actionIconBg: {
    width: 62, height: 62,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 10,
    ...SHADOW.soft,
  },
  actionBtnText: { color: COLORS.text, fontSize: 13, fontWeight: '700' },

  transactionsSection: { marginTop: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  seeAllText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  
  transactionsList: {
      backgroundColor: COLORS.white,
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      ...SHADOW.soft,
  },
  transactionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.borderLight,
  },
  transactionIconBg: {
      width: 48, height: 48,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
  },
  transactionInfo: { flex: 1 },
  transactionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  transactionDate: { fontSize: 12, color: COLORS.textMuted },
  transactionAmount: { fontSize: 16, fontWeight: 'bold' },
});