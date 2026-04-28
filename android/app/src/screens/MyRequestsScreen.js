import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

const MyRequestsScreen = () => {
  const { showAlert } = useAlert();
  const navigation = useNavigation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchRequests();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchRequests = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/mobile/requests/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(response.data);
    } catch (error) {
      console.log('Fetch requests error:', error);
      showAlert({
        title: 'Error',
        message: 'Failed to load your cargo requests',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const isPendingPayment = item?.invoice?.status === 'Awaiting Bank Approval' && item.invoice;
    
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.statusBadge}>{item?.invoice?.status || 'Pending'}</Text>
          <Text style={styles.dateText}>{new Date(item.created_at).toLocaleDateString()}</Text>
        </View>
        
        <View style={styles.locationRow}>
          <Icon name="location" size={16} color={COLORS.primary} />
          <Text style={styles.addressText} numberOfLines={1}>{item.pickup_address}</Text>
        </View>
        <View style={styles.locationRow}>
          <Icon name="flag" size={16} color={COLORS.accent} />
          <Text style={styles.addressText} numberOfLines={1}>{item.dropoff_address}</Text>
        </View>

        <Text style={styles.description}>{item.cargo_description}</Text>

        {item.invoice && (
          <View style={styles.invoiceInfo}>
            <Text style={styles.invoiceText}>Invoice: {item.invoice.invoice_number}</Text>
            <Text style={styles.invoiceText}>Total: SAR {item.invoice.grand_total}</Text>
          </View>
        )}

        {isPendingPayment && (
          <TouchableOpacity 
            style={styles.payButton}
            onPress={() => navigation.navigate('Payment', { request: item })}
          >
            <Text style={styles.payButtonText}>Pay Now</Text>
            <Icon name="arrow-forward" size={16} color={COLORS.white} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Requests</Text>
      </View>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="document-text-outline" size={50} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>You haven't made any requests yet.</Text>
          </View>
        }
      />
    </View>
  );
};

export default MyRequestsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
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
  listContainer: { padding: 15 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: 15,
    marginBottom: 15,
    ...SHADOW,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  statusBadge: {
    backgroundColor: COLORS.accent,
    color: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 'bold',
  },
  dateText: { color: COLORS.textMuted, fontSize: 12 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  addressText: { color: COLORS.text, marginLeft: 8, flex: 1, fontSize: 13 },
  description: { color: COLORS.textMuted, fontSize: 13, marginTop: 10, fontStyle: 'italic' },
  invoiceInfo: {
    marginTop: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  invoiceText: { fontWeight: 'bold', color: COLORS.text },
  payButton: {
    backgroundColor: COLORS.success || '#28a745',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    marginTop: 15,
  },
  payButtonText: { color: COLORS.white, fontWeight: 'bold', marginRight: 5 },
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: COLORS.textMuted, marginTop: 10 },
});
