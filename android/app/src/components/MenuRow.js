import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';

const MenuRow = ({ icon, label, onPress, color = COLORS.primary, isLast = false }) => (
  <TouchableOpacity
    style={[styles.row, isLast && styles.noBorder]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Icon name={icon} size={22} color={color} />
    <Text style={[styles.label, { color }]}>{label}</Text>
    <Icon name="chevron-forward" size={20} color={COLORS.borderLight} />
  </TouchableOpacity>
);

export default MenuRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f1f1',
  },
  noBorder: {
    borderBottomWidth: 0,
  },
  label: {
    flex: 1,
    marginLeft: 15,
    fontSize: 16,
  },
});
