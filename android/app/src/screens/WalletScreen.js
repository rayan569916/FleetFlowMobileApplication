import React, { useState } from 'react';
import {
  Dimensions,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '@env';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../constants/theme';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);
const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);
const CONTENT_WIDTH = Math.min(width - s(36), s(400));
const PAGE_PADDING = Math.max((width - CONTENT_WIDTH) / 2, s(18));

const walletBg = require('../assets/figma_wallet/wallet_screen_bg.png');
const walletCard = require('../assets/figma_wallet/wallet_balance_card.png');
const actionTile = require('../assets/figma_wallet/wallet_action_tile.png');
const securityBanner = require('../assets/figma_wallet/wallet_security_banner.png');

const formatTransactionDate = isoDate => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatBalance = value => {
  const amount = Number.parseFloat(value);
  if (Number.isNaN(amount)) return '0.00';
  return amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const fallbackTransactions = [
  {
    id: 'sample-1',
    titleKey: 'wallet.sampleTransactions.topUp',
    date: '13 Sep 2025    02:15 PM',
    amount: '1,000.00',
    type: 'credit',
    icon: 'wallet-outline',
  },
  {
    id: 'sample-2',
    titleKey: 'wallet.sampleTransactions.sentTo',
    date: '13 Sep 2025    02:15 PM',
    amount: '500.00',
    type: 'debit',
    icon: 'paper-plane',
  },
  {
    id: 'sample-3',
    titleKey: 'wallet.sampleTransactions.bookingPayment',
    date: '13 Sep 2025    02:15 PM',
    amount: '750.00',
    type: 'credit',
    icon: 'cube-outline',
  },
  {
    id: 'sample-4',
    titleKey: 'wallet.sampleTransactions.refund',
    date: '13 Sep 2025    02:15 PM',
    amount: '250.00',
    type: 'credit',
    icon: 'cash-outline',
  },
];

const actionItems = [
  { labelKey: 'wallet.actions.topUp', matchLabel: 'Top Up', icon: 'add' },
  { labelKey: 'wallet.actions.send', matchLabel: 'Send', icon: 'paper-plane' },
  { labelKey: 'wallet.actions.history', matchLabel: 'History', icon: 'document-text' },
  { labelKey: 'wallet.actions.more', matchLabel: 'More', icon: 'ellipsis-horizontal' },
];

const WalletScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [userData, setUserData] = useState({ name: t('wallet.user'), balance: '0.00' });
  const [transactions, setTransactions] = useState([]);

useFocusEffect(
  React.useCallback(() => {
    fetchUserData();
    fetchTransactions();
  }, [])
);

  const fetchTransactions = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/mobile/wallet/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const items = (res.data?.items || []).map(t => ({
        id: String(t.id),
        title: t.title,
        date: formatTransactionDate(t.date),
        amount: parseFloat(t.amount).toFixed(2),
        type: t.type,
        icon: t.icon || 'wallet-outline',
      }));
      setTransactions(items);
    } catch (err) {
      console.log('Error fetching wallet transactions', err);
    }
  };

const fetchUserData = async () => {
  try {
    const token = await AsyncStorage.getItem('token');

    if (!token) {
      setUserData({
        name: t('wallet.user'),
        balance: '0.00',
      });
      return;
    }

    const res = await axios.get(
      `${API_URL}/api/mobile/auth_mobile/profile`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setUserData({
      name: res.data?.name || t('wallet.user'),
      balance:
        res.data?.wallet_balance !== null &&
        res.data?.wallet_balance !== undefined
          ? parseFloat(res.data.wallet_balance).toFixed(2)
          : '0.00',
    });

  } catch (err) {
    console.log(
      'Error fetching latest user data for wallet:',
      err
    );
  }
};

  const visibleTransactions = transactions.length
    ? transactions.slice(0, 4)
    : fallbackTransactions;

  const renderTransaction = (item, index) => {
    const isCredit = item.type === 'credit';

    return (
      <View
        key={item.id}
        style={[
          styles.transactionItem,
          index === visibleTransactions.length - 1 &&
            styles.lastTransactionItem,
        ]}
      >
        <View
          style={[
            styles.transactionIconOuter,
            isCredit ? styles.creditOuter : styles.debitOuter,
          ]}
        >
          <View
            style={[
              styles.transactionIconInner,
              isCredit ? styles.creditInner : styles.debitInner,
            ]}
          >
            <Icon name={item.icon} size={s(18)} color={COLORS.white} />
          </View>
        </View>

        <View style={styles.transactionInfo}>
          <Text style={styles.transactionTitle} numberOfLines={1}>
            {item.titleKey ? t(item.titleKey) : item.title}
          </Text>
          <Text style={styles.transactionDate} numberOfLines={1}>
            {item.date}
          </Text>
        </View>

        <View style={styles.transactionAmountWrap}>
          <Text style={styles.transactionSign}>{isCredit ? '+' : '-'}</Text>
          <Text style={styles.transactionCurrency}>ريال</Text>
          <Text style={styles.transactionAmount}>{item.amount}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={walletBg}
        style={styles.background}
        resizeMode="cover"
      >
        <View
          style={[
            styles.header,
            {
              height: insets.top + s(87),
              paddingTop: insets.top + s(6),
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerIconButton}
          >
            <Icon name="arrow-back" size={s(25)} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('wallet.myWallet')}</Text>
          <TouchableOpacity style={styles.headerIconButton}>
            <Icon
              name="notifications-outline"
              size={s(22)}
              color={COLORS.white}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + s(118) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <ImageBackground
            source={walletCard}
            style={styles.balanceCard}
            imageStyle={styles.balanceCardImage}
            resizeMode="stretch"
          >
            <View style={styles.balanceTopRow}>
              <Icon name="wallet-outline" size={s(16)} color={COLORS.accent} />
              <Text style={styles.balanceLabel}>{t('wallet.totalBalance')}</Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.currency}>ريال</Text>
              <Text style={styles.totalBalance} numberOfLines={1}>
                {formatBalance(userData.balance)}
              </Text>
            </View>

            <Text style={styles.availableLabel}>{t('wallet.availableBalance')}</Text>

            <View style={styles.cardBottomRow}>
              <View style={styles.statBlock}>
                <View style={styles.statIcon}>
                  <Text style={styles.statIconText}>S</Text>
                </View>
                <View>
                  <Text style={styles.statLabel}>{t('wallet.lockedBalance')}</Text>
                  <Text style={styles.statValue}>ريال 0.00</Text>
                </View>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statBlock}>
                <View style={styles.statIcon}>
                  <Icon
                    name="card-outline"
                    size={s(12)}
                    color={COLORS.accent}
                  />
                </View>
                <View>
                  <Text style={styles.statLabel}>{t('wallet.cardLinked')}</Text>
                  <Text style={styles.statValue}>{t('wallet.yes')}</Text>
                </View>
              </View>
            </View>
          </ImageBackground>

          <View style={styles.actionsRow}>
            {actionItems.map(item => {
              const isPrimary = item.matchLabel === 'Top Up';

              return (
                <TouchableOpacity
                  key={item.matchLabel}
                  activeOpacity={0.85}
                  style={styles.actionButton}
                  onPress={
                    item.matchLabel === 'History' ? fetchTransactions : undefined
                  }
                >
                  <ImageBackground
                    source={actionTile}
                    style={styles.actionTile}
                    imageStyle={styles.actionTileImage}
                    resizeMode="stretch"
                  >
                    <View
                      style={[
                        styles.actionIconCircle,
                        isPrimary && styles.actionIconCirclePrimary,
                      ]}
                    >
                      <Icon
                        name={item.icon}
                        size={item.matchLabel === 'More' ? s(20) : s(25)}
                        color={isPrimary ? COLORS.white : '#6421B5'}
                      />
                    </View>
                  </ImageBackground>

                  <Text style={styles.actionLabel}>{t(item.labelKey)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('wallet.recentTransactions')}</Text>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>{t('wallet.viewAll')}</Text>
              <Icon name="arrow-forward" size={s(12)} color="#3D1379" />
            </TouchableOpacity>
          </View>

          <View style={styles.transactionsList}>
            {visibleTransactions.map(renderTransaction)}
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

export default WalletScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  background: {
    flex: 1,
  },
  header: {
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: s(16),
    borderBottomLeftRadius: s(30),
    borderBottomRightRadius: s(30),
    backgroundColor: 'rgba(64,15,120,0.22)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: fs(24, 18),
    fontWeight: '600',
  },
  headerIconButton: {
    width: s(42),
    height: s(42),
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingTop: s(36),
    paddingHorizontal: PAGE_PADDING,
  },
  balanceCard: {
    width: CONTENT_WIDTH,
    height: s(270),
    paddingHorizontal: s(55),
    paddingTop: s(55),
    marginBottom: s(21),
    overflow: 'hidden',
  },
  balanceCardImage: {
    borderRadius: s(29),
  },
  balanceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceLabel: {
    color: '#CBBAF6',
    fontSize: fs(14, 11),
    fontWeight: '600',
    marginLeft: s(8),
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: s(4),
  },
  currency: {
    color: COLORS.white,
    fontSize: fs(17, 13),
    fontWeight: '800',
    marginRight: s(8),
    marginBottom: s(5),
  },
  totalBalance: {
    flexShrink: 1,
    color: COLORS.white,
    fontSize: fs(32, 24),
    lineHeight: fs(38, 29),
    fontWeight: '800',
  },
  availableLabel: {
    color: '#CBBAF6',
    fontSize: fs(12, 10),
    fontWeight: '600',
    marginTop: s(1),
  },
  cardBottomRow: {
    position: 'absolute',
    left: s(55),
    right: s(26),
    bottom: s(45),
    height: s(32),
    flexDirection: 'row',
    alignItems: 'center',
  },
  statBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIcon: {
    width: s(25),
    height: s(25),
    borderRadius: s(13),
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: s(9),
  },
  statIconText: {
    color: COLORS.accent,
    fontSize: fs(10, 8),
    fontWeight: '800',
  },
  statLabel: {
    color: '#CBBAF6',
    fontSize: fs(11, 8),
    fontWeight: '600',
  },
  statValue: {
    color: COLORS.white,
    fontSize: fs(12, 9),
    fontWeight: '800',
    marginTop: s(1),
  },
  statDivider: {
    width: 1,
    height: s(27),
    backgroundColor: 'rgba(203,186,246,0.42)',
    marginHorizontal: s(18),
  },
  actionsRow: {
    width: CONTENT_WIDTH,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: s(31),
  },

  actionButton: {
    width: s(76),
    alignItems: 'center',
  },

  /* Small glassmorphism rectangle */
  actionTile: {
    width: s(68),
    height: s(58),

    alignItems: 'center',
    justifyContent: 'center',

    borderRadius: s(16),

    backgroundColor: 'rgba(255, 255, 255, 0.58)',

    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',

    overflow: 'hidden',

    shadowColor: '#6421B5',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },

  /*
   * IMPORTANT:
   * Keep the yellow decorative image.
   * This is applied to the actionTile ImageBackground.
   */
  actionTileImage: {
    borderRadius: s(16),
  },

  actionIconCircle: {
    width: s(40),
    height: s(40),

    borderRadius: s(20),

    backgroundColor: 'rgba(234, 223, 245, 0.92)',

    alignItems: 'center',
    justifyContent: 'center',

    marginTop: -s(2),

    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.75)',

    shadowColor: '#6421B5',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },

  actionIconCirclePrimary: {
    backgroundColor: '#6421B5',

    borderColor: 'rgba(255, 255, 255, 0.9)',

    shadowColor: '#6421B5',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 7,
    elevation: 4,
  },

  actionLabel: {
    color: '#4D1290',
    fontSize: fs(13, 10),
    fontWeight: '700',
    marginTop: s(5),
  },
  sectionHeader: {
    width: CONTENT_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: s(12),
  },
  sectionTitle: {
    color: '#4D1290',
    fontSize: fs(21, 17),
    fontWeight: '800',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: s(4),
    paddingVertical: s(6),
  },
  viewAllText: {
    color: '#3D1379',
    fontSize: fs(10, 9),
    fontWeight: '600',
    marginRight: s(4),
  },
transactionsList: {
  width: CONTENT_WIDTH,

  minHeight: s(248),

  paddingHorizontal: 0,
  paddingVertical: s(2),

  marginBottom: s(21),

  backgroundColor: 'transparent',
},

transactionItem: {
  minHeight: s(58),

  flexDirection: 'row',
  alignItems: 'center',

  marginBottom: s(8),

  paddingHorizontal: s(10),

  borderRadius: s(16),

  // Glassmorphism
  backgroundColor: 'rgba(255, 255, 255, 0.58)',

  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.85)',

  shadowColor: '#7E55A8',
  shadowOffset: {
    width: 0,
    height: s(3),
  },
  shadowOpacity: 0.13,
  shadowRadius: s(7),

},

lastTransactionItem: {
  marginBottom: 0,
},

/* Outer icon glass circle */
transactionIconOuter: {
  width: s(40),
  height: s(40),

  borderRadius: s(20),

  alignItems: 'center',
  justifyContent: 'center',

  marginRight: s(9),

  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.8)',
},

creditOuter: {
  backgroundColor: 'rgba(234, 223, 245, 0.88)',
},

debitOuter: {
  backgroundColor: 'rgba(255, 243, 190, 0.90)',
},

transactionIconInner: {
  width: s(31),
  height: s(31),

  borderRadius: s(15.5),

  alignItems: 'center',
  justifyContent: 'center',

  shadowColor: '#5B218E',
  shadowOffset: {
    width: 0,
    height: s(2),
  },
  shadowOpacity: 0.16,
  shadowRadius: s(4),

  elevation: 2,
},

creditInner: {
  backgroundColor: '#6421B5',
},

debitInner: {
  backgroundColor: '#FFC319',
},

transactionInfo: {
  flex: 1,
  minWidth: 0,

  paddingRight: s(6),
},

transactionTitle: {
  color: '#54149E',

  fontSize: fs(11, 9),
  fontWeight: '800',

  marginBottom: s(3),
},

transactionDate: {
  color: 'rgba(0, 0, 0, 0.28)',

  fontSize: fs(8, 7),
  fontWeight: '500',
},

transactionAmountWrap: {
  minWidth: s(70),

  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
},

transactionSign: {
  color: '#13624F',

  fontSize: fs(13, 11),
  fontWeight: '800',

  marginRight: s(3),
},

transactionCurrency: {
  color: '#13624F',

  fontSize: fs(14, 12),
  fontWeight: '800',

  marginRight: s(3),
},

transactionAmount: {
  color: '#13624F',

  fontSize: fs(13, 11),
  fontWeight: '800',
},



});
