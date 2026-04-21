import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

const STATUS_COLORS = {
  Delivered: { bg: COLORS.successBg, text: COLORS.successText },
  Canceled:  { bg: COLORS.dangerBg,  text: COLORS.danger },
  'In Transit': { bg: '#fff8e1', text: '#f57f17' },
};

const StatusBadge = ({ status }) => {
  const colors = STATUS_COLORS[status] || { bg: COLORS.borderLight, text: COLORS.textLight };
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{status}</Text>
    </View>
  );
};

export default StatusBadge;

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  text: {
    fontSize: 12,
    fontWeight: 'bold',
  },
});
