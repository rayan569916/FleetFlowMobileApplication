import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS } from '../constants/theme';

const SearchBar = ({ placeholder = 'Search...', value, onChangeText, style }) => (
  <View style={[styles.container, style]}>
    <Icon name="search-outline" size={20} color={COLORS.textPlaceholder} />
    <TextInput
      placeholder={placeholder}
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholderTextColor={COLORS.textPlaceholder}
    />
  </View>
);

export default SearchBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    paddingHorizontal: 15,
    alignItems: 'center',
    height: 45,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.text,
  },
});
