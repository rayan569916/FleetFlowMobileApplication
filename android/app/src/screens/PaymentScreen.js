import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ImageBackground,
  ActivityIndicator,
  Switch,
  TextInput,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../constants/theme';
import { useAlert } from '../context/AlertContext';
import {
  getProfileCache,
  setProfileCache,
  updateProfileCache,
} from '../utils/cacheUtils';

/* ============================================================
   RESPONSIVE SCALING — same system as WalletScreen
   ============================================================ */

const { width } = Dimensions.get('window');
const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);
const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);
const CONTENT_WIDTH = Math.min(width - s(36), s(400));
const PAGE_PADDING = Math.max((width - CONTENT_WIDTH) / 2, s(18));

/* ============================================================
   SAME BACKGROUND AS WALLET SCREEN
   ============================================================ */

const walletBg = require('../assets/figma_wallet/wallet_screen_bg.png');

const getTodayString = () => new Date().toISOString().split('T')[0];

const PaymentScreen = () => {
  const { t } = useTranslation();
  const { showAlert } = useAlert();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const request = route.params?.request;

  /* ==========================================================
     NO REQUEST SELECTED
     ========================================================== */

  if (!request) {
    return (
      <ImageBackground
        source={walletBg}
        style={styles.background}
        resizeMode="cover"
      >
        <View
          style={[
            styles.header,
            { height: insets.top + s(87), paddingTop: insets.top + s(6) },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerIconButton}
          >
            <Icon name="arrow-back" size={s(25)} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('payment.paymentSummary')}</Text>
          <View style={styles.headerIconButton} />
        </View>

        <View style={styles.emptyStateWrap}>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Icon name="receipt-outline" size={s(40)} color="#6421B5" />
            </View>

            <Text style={styles.emptyTitle}>{t('payment.noRequestSelectedTitle')}</Text>

            <Text style={styles.emptyDescription}>
              {t('payment.noRequestSelectedDescription')}
            </Text>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => navigation.navigate('MyRequests')}
              activeOpacity={0.88}
            >
              <Text style={styles.confirmButtonText}>{t('payment.manageMyRequests')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    );
  }

  const [selectedMethod, setSelectedMethod] = useState('');
  const [loading, setLoading] = useState(false);

  const [walletBalance, setWalletBalance] = useState(0);
  const [useWallet, setUseWallet] = useState(false);
  const [walletAmountInput, setWalletAmountInput] = useState('');

  const grandTotal = request.invoice?.grand_total || 0;
  const isInvoiceToday = request.invoice?.date === getTodayString();
  const walletAmountApplied = useWallet
    ? Math.min(parseFloat(walletAmountInput) || 0, walletBalance, grandTotal)
    : 0;
  const payableNow = Math.max(0, grandTotal - walletAmountApplied);

  useEffect(() => {
    const loadWalletBalance = async () => {
      try {
        const cachedProfile = await getProfileCache();
        if (cachedProfile) {
          setWalletBalance(parseFloat(cachedProfile.wallet_balance) || 0);
          return;
        }
        const token = await AsyncStorage.getItem('token');
        const res = await axios.get(
          `${API_URL}/api/mobile/auth_mobile/profile`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setWalletBalance(parseFloat(res.data?.wallet_balance) || 0);
        await setProfileCache(res.data);
      } catch (error) {
        console.log('Wallet balance fetch error:', error);
      }
    };
    loadWalletBalance();
  }, []);

  const handleUseMaxWallet = () => {
    const max = Math.min(walletBalance, grandTotal);
    setWalletAmountInput(max ? String(max) : '');
  };

  const handleConfirmPayment = async () => {
    if (!selectedMethod) {
      showAlert({
        title: t('payment.alerts.selectionRequiredTitle'),
        message: t('payment.alerts.selectionRequiredMessage'),
        type: 'warning',
      });
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/api/mobile/requests/${request.id}/payment`,
        {
          payment_method: selectedMethod,
          use_wallet: walletAmountApplied > 0,
          wallet_amount: walletAmountApplied,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data?.wallet_balance !== undefined) {
        setWalletBalance(response.data.wallet_balance);
        await updateProfileCache(p => ({
          ...p,
          wallet_balance: response.data.wallet_balance,
        }));
      }

      let successMessage = '';
      if (selectedMethod === 'Direct Cash' || selectedMethod === 'Swipe') {
        successMessage = t('payment.alerts.cashSwipeMessage', { method: selectedMethod });
      } else {
        successMessage = t('payment.alerts.bankTransferMessage');
      }

      showAlert({
        title: t('payment.alerts.processedTitle'),
        message: successMessage,
        type: 'success',
        onConfirm: () => navigation.navigate('MyRequests'),
      });
    } catch (error) {
      console.log('Payment confirm error:', error);
      showAlert({
        title: t('payment.alerts.failedTitle'),
        message:
          error.response?.data?.message || t('payment.alerts.failedMessage'),
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================================
     PAYMENT METHOD CARD — restyled to match the glassmorphism
     transaction-row treatment from WalletScreen
     ========================================================== */

  const renderOption = (method, iconName, labelKey) => {
    const active = selectedMethod === method;

    return (
      <TouchableOpacity
        key={method}
        style={[styles.methodCard, active && styles.methodCardSelected]}
        onPress={() => setSelectedMethod(method)}
        activeOpacity={0.88}
      >
        <View
          style={[
            styles.methodIconOuter,
            active && styles.methodIconOuterActive,
          ]}
        >
          <View
            style={[
              styles.methodIconInner,
              active && styles.methodIconInnerActive,
            ]}
          >
            <Icon
              name={iconName}
              size={s(19)}
              color={active ? COLORS.white : '#6421B5'}
            />
          </View>
        </View>

        <Text style={[styles.methodText, active && styles.methodTextSelected]}>
          {t(labelKey)}
        </Text>

        {active && (
          <Icon name="checkmark-circle" size={s(22)} color="#6421B5" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={walletBg}
        style={styles.background}
        resizeMode="cover"
      >
        {/* ================= HEADER ================= */}
        <View
          style={[
            styles.header,
            { height: insets.top + s(87), paddingTop: insets.top + s(6) },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerIconButton}
          >
            <Icon name="arrow-back" size={s(25)} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('payment.selectPayment')}</Text>
          <View style={styles.headerIconButton} />
        </View>

        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: s(24) },
          ]}
        >
          {/* ================= INVOICE SUMMARY ================= */}
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <View style={styles.cardTitleIcon}>
                <Icon
                  name="document-text-outline"
                  size={s(16)}
                  color="#6421B5"
                />
              </View>
              <Text style={styles.cardTitle}>{t('payment.invoiceSummary')}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('payment.invoiceNumber')}</Text>
              <Text style={styles.summaryValue}>
                {request.invoice?.invoice_number}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('payment.amountDue')}</Text>
              <Text style={styles.summaryTotal}>ريال {grandTotal}</Text>
            </View>

            {walletAmountApplied > 0 && (
              <>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t('payment.walletApplied')}</Text>
                  <Text style={[styles.summaryValue, styles.successText]}>
                    -ريال {walletAmountApplied.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t('payment.payableNow')}</Text>
                  <Text style={styles.summaryTotal}>
                    ريال {payableNow.toFixed(2)}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* ================= WALLET BALANCE ================= */}
          {isInvoiceToday && walletBalance > 0 && (
            <View style={styles.card}>
              <View style={styles.walletToggleRow}>
                <View style={styles.walletToggleLeft}>
                  <View style={styles.walletIconCircle}>
                    <Icon name="wallet-outline" size={s(18)} color="#6421B5" />
                  </View>

                  <View style={styles.walletTextWrap}>
                    <Text style={styles.cardTitle}>{t('payment.useWalletBalance')}</Text>
                    <Text style={styles.walletBalanceText}>
                      {t('payment.available', { amount: walletBalance.toFixed(2) })}
                    </Text>
                  </View>
                </View>

                <Switch
                  value={useWallet}
                  onValueChange={val => {
                    setUseWallet(val);
                    if (val && !walletAmountInput) handleUseMaxWallet();
                  }}
                  trackColor={{
                    true: '#6421B5',
                    false: 'rgba(100,33,181,0.15)',
                  }}
                  thumbColor={COLORS.white}
                />
              </View>

              {useWallet && (
                <View style={styles.walletInputRow}>
                  <View style={styles.walletInputWrap}>
                    <Text style={styles.walletInputCurrency}>ريال</Text>
                    <TextInput
                      style={styles.walletInput}
                      keyboardType="numeric"
                      value={walletAmountInput}
                      onChangeText={setWalletAmountInput}
                      placeholder="0.00"
                      placeholderTextColor="rgba(100,33,181,0.35)"
                    />
                  </View>

                  <TouchableOpacity
                    style={styles.useMaxButton}
                    onPress={handleUseMaxWallet}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.useMaxButtonText}>{t('payment.useMax')}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* ================= PAYMENT METHOD ================= */}
          <Text style={styles.sectionTitle}>{t('payment.paymentMethod')}</Text>

          {renderOption('Direct Cash', 'cash-outline', 'payment.methods.directCash')}
          {renderOption('Swipe', 'card-outline', 'payment.methods.swipe')}
          {renderOption('Direct Bank Transfer', 'business-outline', 'payment.methods.directBankTransfer')}

          {/* ================= BANK TRANSFER DETAILS ================= */}
          {selectedMethod === 'Direct Bank Transfer' && (
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <View style={styles.cardTitleIcon}>
                  <Icon name="qr-code-outline" size={s(16)} color="#6421B5" />
                </View>
                <Text style={styles.cardTitle}>{t('payment.scanAndTransfer')}</Text>
              </View>

              <View style={styles.qrContainer}>
                <Image
                  source={require('../assets/icons/QR_Code.png')}
                  style={{ width: s(180), height: s(180) }}
                  resizeMode="contain"
                />
                <Text style={styles.qrText}>{t('payment.scanViaBankingApp')}</Text>
              </View>

              <View style={styles.bankDetails}>
                <View style={styles.bankDetailRow}>
                  <Text style={styles.bankDetailLabel}>{t('payment.bankName')}</Text>
                  <Text style={styles.bankDetailValue}>{t('payment.bankNameValue')}</Text>
                </View>
                <View style={styles.bankDetailRow}>
                  <Text style={styles.bankDetailLabel}>{t('payment.accountNo')}</Text>
                  <Text style={styles.bankDetailValue}>
                    355000010006080487428
                  </Text>
                </View>
                <View style={styles.bankDetailRow}>
                  <Text style={styles.bankDetailLabel}>{t('payment.iban')}</Text>
                  <Text style={styles.bankDetailValue}>
                    SA6780000355608010487438
                  </Text>
                </View>
              </View>

              <View style={styles.bankWarningBox}>
                <Icon
                  name="alert-circle-outline"
                  size={s(15)}
                  color="#C70039"
                />
                <Text style={styles.bankWarning}>
                  {t('payment.bankTransferWarning')}
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* ================= FOOTER ================= */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + s(16) }]}>
          <TouchableOpacity
            style={[
              styles.confirmButton,
              (loading || !selectedMethod) && styles.confirmButtonDisabled,
            ]}
            onPress={handleConfirmPayment}
            disabled={loading || !selectedMethod}
            activeOpacity={0.88}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.confirmButtonText}>
                  {selectedMethod === 'Direct Bank Transfer'
                    ? t('payment.confirmTransferred')
                    : t('payment.confirmSelection')}
                </Text>
                <Icon name="arrow-forward" size={s(17)} color={COLORS.white} />
              </>
            )}
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
};

export default PaymentScreen;

/* ==============================================================
   STYLES — same design language as WalletScreen
   ============================================================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },

  /* ================= HEADER — identical structure to Wallet's ================= */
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
    fontSize: fs(20, 16),
    fontWeight: '600',
  },
  headerIconButton: {
    width: s(42),
    height: s(42),
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ================= SCROLL ================= */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: s(24),
    paddingHorizontal: PAGE_PADDING,
  },

  /* ================= GLASS CARD (shared) ================= */
  card: {
    width: CONTENT_WIDTH,
    borderRadius: s(18),
    backgroundColor: 'rgba(255,255,255,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    padding: s(16),
    marginBottom: s(16),
    shadowColor: '#7E55A8',
    shadowOffset: { width: 0, height: s(4) },
    shadowOpacity: 0.15,
    shadowRadius: s(9),
  },

  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: s(12),
  },
  cardTitleIcon: {
    width: s(30),
    height: s(30),
    borderRadius: s(10),
    backgroundColor: 'rgba(100,33,181,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: s(9),
  },
  cardTitle: {
    color: '#4D1290',
    fontSize: fs(14, 12),
    fontWeight: '800',
  },

  /* ================= SUMMARY ROWS ================= */
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: s(6),
  },
  summaryLabel: {
    color: '#8F8F8F',
    fontSize: fs(11, 10),
    fontWeight: '500',
  },
  summaryValue: {
    color: '#3F3549',
    fontSize: fs(12, 10),
    fontWeight: '700',
  },
  summaryTotal: {
    color: '#6421B5',
    fontSize: fs(17, 14),
    fontWeight: '800',
  },
  successText: {
    color: '#13624F',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(100,33,181,0.08)',
  },

  /* ================= WALLET BALANCE ================= */
  walletToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  walletToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    marginRight: s(10),
  },
  walletIconCircle: {
    width: s(38),
    height: s(38),
    borderRadius: s(13),
    backgroundColor: 'rgba(234,223,245,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: s(10),
  },
  walletTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  walletBalanceText: {
    color: '#8F8F8F',
    fontSize: fs(10, 9),
    fontWeight: '600',
    marginTop: s(3),
  },
  walletInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: s(14),
  },
  walletInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: s(46),
    borderRadius: s(13),
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(100,33,181,0.15)',
    paddingHorizontal: s(12),
    marginRight: s(10),
  },
  walletInputCurrency: {
    color: '#6421B5',
    fontSize: fs(12, 10),
    fontWeight: '700',
    marginRight: s(8),
  },
  walletInput: {
    flex: 1,
    color: '#3F3549',
    fontSize: fs(13, 11),
    fontWeight: '600',
    padding: 0,
  },
  useMaxButton: {
    height: s(46),
    borderRadius: s(13),
    backgroundColor: 'rgba(100,33,181,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: s(16),
  },
  useMaxButtonText: {
    color: '#6421B5',
    fontSize: fs(11, 10),
    fontWeight: '800',
  },

  /* ================= SECTION TITLE ================= */
  sectionTitle: {
    width: CONTENT_WIDTH,
    color: '#4D1290',
    fontSize: fs(16, 13),
    fontWeight: '800',
    marginBottom: s(12),
  },

  /* ================= PAYMENT METHOD CARDS ================= */
  methodCard: {
    width: CONTENT_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: s(16),
    backgroundColor: 'rgba(255,255,255,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    paddingVertical: s(12),
    paddingHorizontal: s(14),
    marginBottom: s(11),
    shadowColor: '#7E55A8',
    shadowOffset: { width: 0, height: s(3) },
    shadowOpacity: 0.12,
    shadowRadius: s(7),
  },
  methodCardSelected: {
    borderColor: '#6421B5',
    backgroundColor: 'rgba(234,223,245,0.55)',
  },
  methodIconOuter: {
    width: s(42),
    height: s(42),
    borderRadius: s(14),
    backgroundColor: 'rgba(234,223,245,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: s(13),
  },
  methodIconOuterActive: {
    backgroundColor: 'rgba(100,33,181,0.15)',
  },
  methodIconInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodIconInnerActive: {},
  methodText: {
    flex: 1,
    color: '#8F8F8F',
    fontSize: fs(13, 11),
    fontWeight: '600',
  },
  methodTextSelected: {
    color: '#4D1290',
    fontWeight: '800',
  },

  /* ================= BANK TRANSFER ================= */
  qrContainer: {
    alignItems: 'center',
    paddingVertical: s(14),
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: s(14),
    marginBottom: s(14),
  },
  qrText: {
    color: '#8F8F8F',
    fontSize: fs(10, 9),
    marginTop: s(8),
    fontWeight: '600',
  },
  bankDetails: {
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: s(14),
    padding: s(12),
  },
  bankDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: s(6),
  },
  bankDetailLabel: {
    color: '#8F8F8F',
    fontSize: fs(10, 9),
    fontWeight: '600',
  },
  bankDetailValue: {
    color: '#3F3549',
    fontSize: fs(11, 9),
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: s(10),
  },
  bankWarningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(199,0,57,0.08)',
    borderRadius: s(12),
    padding: s(10),
    marginTop: s(14),
  },
  bankWarning: {
    flex: 1,
    fontSize: fs(10, 9),
    color: '#C70039',
    fontWeight: '600',
    marginLeft: s(7),
    lineHeight: fs(14, 12),
  },

  /* ================= EMPTY STATE (no request) ================= */
  emptyStateWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PAGE_PADDING,
  },
  emptyCard: {
    width: CONTENT_WIDTH,
    borderRadius: s(20),
    backgroundColor: 'rgba(255,255,255,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    padding: s(28),
    shadowColor: '#7E55A8',
    shadowOffset: { width: 0, height: s(5) },
    shadowOpacity: 0.18,
    shadowRadius: s(10),
  },
  emptyIconCircle: {
    width: s(80),
    height: s(80),
    borderRadius: s(40),
    backgroundColor: 'rgba(234,223,245,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: s(18),
  },
  emptyTitle: {
    color: '#4D1290',
    fontSize: fs(17, 15),
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyDescription: {
    color: '#8F8F8F',
    fontSize: fs(12, 11),
    textAlign: 'center',
    marginTop: s(8),
    marginBottom: s(22),
    lineHeight: fs(17, 15),
  },

  /* ================= FOOTER / CONFIRM BUTTON ================= */
  footer: {
    paddingHorizontal: PAGE_PADDING,
    paddingTop: s(14),
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderTopLeftRadius: s(24),
    borderTopRightRadius: s(24),
    marginBottom: s(130),
  },
  confirmButton: {
    width: CONTENT_WIDTH,
    height: s(54),
    borderRadius: s(16),
    backgroundColor: '#6421B5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6421B5',
    shadowOffset: { width: 0, height: s(5) },
    shadowOpacity: 0.3,
    shadowRadius: s(9),

  },
  confirmButtonDisabled: {
    opacity: 0.55,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: fs(14, 12),
    fontWeight: '800',
    marginRight: s(8),
  },
});
