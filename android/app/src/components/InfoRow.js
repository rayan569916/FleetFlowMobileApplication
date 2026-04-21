import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';

const InfoRow = ({ icon, label, value }) => (
  <View style={styles.row}>
    <Icon name={icon} size={20} color={COLORS.accent} style={styles.icon} />
    <View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  </View>
);

export default InfoRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  icon: {
    width: 30,
  },
  label: {
    fontSize: 12,
    color: COLORS.textPlaceholder,
  },
  value: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '500',
  },
});
