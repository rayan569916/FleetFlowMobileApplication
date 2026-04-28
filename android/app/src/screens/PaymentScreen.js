import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { useAlert } from '../context/AlertContext';
import AppBackground from '../components/AppBackground';

const PaymentScreen = () => {
  const { showAlert } = useAlert();
  const navigation = useNavigation();
  const route = useRoute();
  const request = route.params?.request;
  
  if (!request) {
    return (
      <View style={styles.container}>
        <AppBackground />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { marginLeft: 10 }]}>Payment Summary</Text>
        </View>
        
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
          <View style={{ 
            width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.background, 
            justifyContent: 'center', alignItems: 'center', marginBottom: 20 
          }}>
            <Icon name="receipt-outline" size={40} color={COLORS.textMuted} />
          </View>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.text, textAlign: 'center' }}>
            No Pending Payment Selected
          </Text>
          <Text style={{ fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 10, paddingHorizontal: 20, marginBottom: 30 }}>
            You need to select a specific request from your list to proceed with its payment.
          </Text>
          
          <TouchableOpacity 
            style={[styles.confirmButton, { width: '100%', maxWidth: 280 }]}
            onPress={() => navigation.navigate('MyRequests')}
          >
            <Text style={styles.confirmButtonText}>Manage My Requests</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  
  const [selectedMethod, setSelectedMethod] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConfirmPayment = async () => {
    if (!selectedMethod) {
      showAlert({
        title: 'Selection Required',
        message: 'Please select a payment method before confirming.',
        type: 'warning'
      });
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      await axios.put(`${API_URL}/api/mobile/requests/${request.id}/payment`, 
        { payment_method: selectedMethod },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      let successMessage = '';
      if (selectedMethod === 'Direct Cash' || selectedMethod === 'Swipe') {
        successMessage = `You selected ${selectedMethod}. Please complete the payment with your assigned driver.`;
      } else {
        successMessage = 'We have received your transfer notice. Your invoice is awaiting bank approval.';
      }

      showAlert({
        title: 'Payment Processed',
        message: successMessage,
        type: 'success',
        onConfirm: () => navigation.navigate('HomeTabs')
      });
    } catch (error) {
      console.log('Payment confirm error:', error);
      showAlert({
        title: 'Payment Failed',
        message: error.response?.data?.message || 'Failed to process payment choice',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const renderOption = (method, iconName) => (
    <TouchableOpacity 
      style={[
        styles.methodCard, 
        selectedMethod === method && styles.methodCardSelected
      ]}
      onPress={() => setSelectedMethod(method)}
    >
      <View style={styles.methodIconWrapper}>
        <Icon name={iconName} size={24} color={selectedMethod === method ? COLORS.primary : COLORS.textMuted} />
      </View>
      <Text style={[
        styles.methodText,
        selectedMethod === method && styles.methodTextSelected
      ]}>
        {method}
      </Text>
      {selectedMethod === method && (
        <Icon name="checkmark-circle" size={24} color={COLORS.primary} style={styles.checkIcon} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <AppBackground />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select Payment</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Invoice Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Invoice Number:</Text>
            <Text style={styles.summaryValue}>{request.invoice?.invoice_number}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Amount Due:</Text>
            <Text style={styles.summaryTotal}>${request.invoice?.grand_total}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Payment Method</Text>

        {renderOption('Direct Cash', 'cash-outline')}
        {renderOption('Swipe', 'card-outline')}
        {renderOption('Direct Bank Transfer', 'business-outline')}

        {selectedMethod === 'Direct Bank Transfer' && (
          <View style={styles.bankTransferSection}>
            <Text style={styles.bankTitle}>Scan & Transfer</Text>
            <View style={styles.qrContainer}>
              <Image source={require('../assets/icons/QR_Code.png')} style={{width: 200, height: 200}} />
              <Text style={styles.qrText}>(Scan via banking app)</Text>
            </View>
            <View style={styles.bankDetails}>
              <Text style={styles.bankDetailText}><Text style={styles.bold}>Bank Name:</Text> Alrajhi Bank</Text>
              <Text style={styles.bankDetailText}><Text style={styles.bold}>Account No:</Text> 355000010006080487428</Text>
              <Text style={styles.bankDetailText}><Text style={styles.bold}>IBAN:</Text> SA6780000355608010487438</Text>
            </View>
            <Text style={styles.bankWarning}>
              Please tap confirm *only after* you have transferred the amount.
            </Text>
          </View>
        )}

      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.confirmButton}
          onPress={handleConfirmPayment}
          disabled={loading || !selectedMethod}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.confirmButtonText}>
              {selectedMethod === 'Direct Bank Transfer' ? 'I Have Transferred the Amount' : 'Confirm Selection'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  backButton: { marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.white },
  scroll: { padding: 20 },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: RADIUS.lg,
    marginBottom: 25,
    ...SHADOW,
  },
  summaryTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 15 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { color: COLORS.textMuted },
  summaryValue: { color: COLORS.text, fontWeight: '600' },
  summaryTotal: { color: COLORS.primary, fontWeight: '700', fontSize: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 15 },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: RADIUS.md,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW,
  },
  methodCardSelected: { borderColor: COLORS.primary, backgroundColor: '#f5f7ff' },
  methodIconWrapper: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center', marginRight: 15,
  },
  methodText: { fontSize: 16, color: COLORS.textMuted, flex: 1 },
  methodTextSelected: { color: COLORS.primary, fontWeight: 'bold' },
  checkIcon: { position: 'absolute', right: 15 },
  bankTransferSection: {
    backgroundColor: COLORS.white, padding: 20, borderRadius: RADIUS.lg, marginTop: 10, ...SHADOW, alignItems: 'center'
  },
  bankTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: COLORS.text },
  qrContainer: { padding: 10, backgroundColor: '#f9f9f9', borderRadius: 10, alignItems: 'center' },
  qrText: { color: COLORS.textMuted, fontSize: 12, marginTop: 5 },
  bankDetails: { marginTop: 20, width: '100%', padding: 15, backgroundColor: '#f9f9f9', borderRadius: RADIUS.md },
  bankDetailText: { color: COLORS.text, marginBottom: 5 },
  bold: { fontWeight: 'bold' },
  bankWarning: { fontSize: 12, color: COLORS.danger || 'red', textAlign: 'center', marginTop: 15, fontWeight: '600' },
  footer: { padding: 20, backgroundColor: 'rgba(255,255,255,0.95)', borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  confirmButton: { backgroundColor: COLORS.primary, height: 55, borderRadius: RADIUS.md, justifyContent: 'center', alignItems: 'center' },
  confirmButtonText: { color: COLORS.white, fontSize: 16, fontWeight: 'bold' }
});
