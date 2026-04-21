import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../constants/theme';

const { width, height } = Dimensions.get('window');

const AppBackground = () => {
  return (
    <View style={styles.absoluteFill} pointerEvents="none">
      <View style={styles.backgroundContainer}>
        {/* Soft decorative floating orbs using theme colors */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
        
        {/* New Geometric Elements */}
        <View style={styles.diagonalBeam} />
        <View style={styles.diamondShape} />
        <View style={styles.dot1} />
        <View style={styles.dot2} />
        <View style={styles.dot3} />
        <View style={styles.overlay} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1, // Ensures it stays behind everything
  },
  backgroundContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  circle1: {
    position: 'absolute',
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: width * 0.75,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
    top: -width * 0.4,
    right: -width * 0.5,
  },
  circle2: {
    position: 'absolute',
    width: width,
    height: width,
    borderRadius: width / 2,
    backgroundColor: COLORS.accent,
    opacity: 0.3,
    bottom: -width * 0.2,
    left: -width * 0.3,
  },
  circle3: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
    top: height * 0.4,
    left: width * 0.4,
  },
  diagonalBeam: {
    position: 'absolute',
    width: width * 1.5,
    height: 120,
    backgroundColor: COLORS.secondary,
    opacity: 0.15,
    transform: [{ rotate: '-35deg' }],
    top: height * 0.25,
    left: -width * 0.2,
  },
  diamondShape: {
    position: 'absolute',
    width: 100,
    height: 100,
    backgroundColor: COLORS.accent,
    opacity: 0.2,
    borderRadius: 20, // makes it a soft squircle
    transform: [{ rotate: '45deg' }],
    top: height * 0.6,
    right: -20,
  },
  dot1: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    opacity: 0.5,
    top: height * 0.15,
    left: width * 0.15,
  },
  dot2: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
    opacity: 0.8,
    top: height * 0.8,
    left: width * 0.8,
  },
  dot3: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.secondary,
    opacity: 0.3,
    top: height * 0.5,
    left: width * 0.05,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(248, 250, 252, 0.4)', // Slightly blends everything into the background
  }
});

export default AppBackground;
