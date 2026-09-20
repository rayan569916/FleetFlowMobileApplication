import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

/* ============================================================
   SOFT GLOW HALO
   Built from a single SVG rect filled with a radial gradient
   that fades to fully transparent at the edges — this is what
   gives an actual soft falloff instead of a hard-edged block.
   ============================================================ */
const GlowHalo = ({ width, height, color, style }) => {
  const gradId = useRef(`glow-${Math.random().toString(36).slice(2)}`).current;

  return (
    <AnimatedSvg
      width={width}
      height={height}
      style={style}
      pointerEvents="none"
    >
      <Defs>
        <RadialGradient id={gradId} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <Stop offset="45%" stopColor={color} stopOpacity="0.55" />
          <Stop offset="75%" stopColor={color} stopOpacity="0.18" />
          <Stop offset="100%" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill={`url(#${gradId})`}
      />
    </AnimatedSvg>
  );
};

const AnimatedGlowButton = ({ title, onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const ripple = useRef(new Animated.Value(0)).current;
  const idleGlow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(idleGlow, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(idleGlow, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [idleGlow]);

  const handlePress = () => {
    scale.stopAnimation();
    glow.stopAnimation();
    ripple.stopAnimation();

    Animated.parallel([
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 0.96,
          duration: 80,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 80,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 100,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(ripple, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(ripple, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    setTimeout(() => {
      onPress?.();
    }, 420);
  };

  const idleOpacity = idleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.85],
  });
  const idleScale = idleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.97, 1.05],
  });

  const burstOpacity = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const burstScale = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });

  const rippleOpacity = ripple.interpolate({
    inputRange: [0, 0.15, 1],
    outputRange: [0, 0.5, 0],
  });
  const rippleScale = ripple.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.25],
  });

  const HALO_W = 300;
  const HALO_H = 110;

  return (
    <View style={styles.wrapper}>
      {/* Permanent, gently breathing halo */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.haloWrap,
          { opacity: idleOpacity, transform: [{ scale: idleScale }] },
        ]}
      >
        <GlowHalo width={HALO_W} height={HALO_H} color="#A78BFA" />
      </Animated.View>

      {/* Brighter burst on tap, layered on top */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.haloWrap,
          { opacity: burstOpacity, transform: [{ scale: burstScale }] },
        ]}
      >
        <GlowHalo width={HALO_W} height={HALO_H} color="#E9D5FF" />
      </Animated.View>

      {/* Ripple ring */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.rippleLayer,
          { opacity: rippleOpacity, transform: [{ scale: rippleScale }] },
        ]}
      />

      <Animated.View
        style={[styles.buttonContainer, { transform: [{ scale }] }]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={handlePress}
          style={styles.touchable}
        >
          <View style={styles.glowButton}>
            <View pointerEvents="none" style={styles.topHighlight} />

            <Text style={styles.glowButtonText}>{title}</Text>

            {/* <View style={styles.startArrow}>
              <View pointerEvents="none" style={styles.startArrowHalo} />
              <View pointerEvents="none" style={styles.startArrowHighlight} />
              <Icon name="arrow-forward" size={16} color="#4D1290" />
            </View> */}
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },

  haloWrap: {
    position: 'absolute',
    width: 300,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },

  rippleLayer: {
    position: 'absolute',
    width: '90%',
    height: 56,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#E9D5FF',
    backgroundColor: 'transparent',
  },

  buttonContainer: {
    width: '75%',
  },

  touchable: {
    width: '100%',
  },

  /* Flat, saturated purple fill with a bright rim — matching the
     reference's "neon tube" look rather than a glossy gradient */
  glowButton: {
    height: 58,
    width: '100%',
    borderRadius: 29,
    backgroundColor: '#6D28D9',
    borderWidth: 2,
    borderColor: '#C4B5FD',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  topHighlight: {
    position: 'absolute',
    top: 2,
    left: 24,
    right: 24,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },

  glowButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  arrowText: {
    color: '#6421B5',
    fontSize: 20,
    fontWeight: '900',
    marginTop: -2,
  },

  startArrowHalo: {
    position: 'absolute',

    width: s(46),
    height: s(46),

    borderRadius: s(23),

    backgroundColor: 'rgba(242,210,27,0.35)',
  },

  startArrow: {
    width: s(34),
    height: s(34),

    borderRadius: s(17),

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#F2D21B',

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',

    shadowColor: '#F2D21B',

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.5,

    shadowRadius: s(8),

    elevation: 6,
  },

  startArrowHighlight: {
    position: 'absolute',

    top: s(4),
    left: s(8),

    width: s(12),
    height: s(5),

    borderRadius: s(4),

    backgroundColor: 'rgba(255,255,255,0.55)',
  },
});

export default AnimatedGlowButton;
