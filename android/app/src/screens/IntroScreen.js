// screens/IntroScreen.js

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Image,
} from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import AnimatedGlowButton from '../components/buttonStyle';
import { COLORS } from '../constants/theme';

// BlurView can paint solid black on some Android devices; the tint overlays
// next to each usage already give the glass look, so only blur on iOS.
const GlassBlur = props =>
  Platform.OS === 'android' ? null : <BlurView {...props} />;

const { width, height } = Dimensions.get('window');

const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);

export default function IntroScreen({ navigation }) {
  const { t } = useTranslation();
  // Intro stays mounted under the next screen in the native stack; its
  // Android SurfaceView video can then black out whatever is on top.
  const isFocused = useIsFocused();

  return (
    <View style={styles.container}>

      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* =====================================================
          VIDEO BACKGROUND
      ===================================================== */}

      {isFocused && (
        <Video
          source={require('../assets/videos/cargo_intro.mp4')}
          style={styles.backgroundVideo}
          resizeMode="cover"
          useTextureView
          repeat={true}
          muted={true}
          paused={false}
          controls={false}
          playInBackground={false}
          playWhenInactive={false}
          ignoreSilentSwitch="ignore"
        />
      )}

      {/* =====================================================
          BACKGROUND OVERLAY
      ===================================================== */}

      <View style={styles.overlay} />

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

<View style={styles.content}>

  {/* Language Selector */}
  <TouchableOpacity
    style={styles.languageButton}
    onPress={() => navigation.navigate('Language')}
    activeOpacity={0.85}
  >
    <GlassBlur
      style={StyleSheet.absoluteFill}
      blurType="light"
      blurAmount={12}
      reducedTransparencyFallbackColor="rgba(255,255,255,0.78)"
    />

    <View style={styles.glassTintLight} />

    <Icon
      name="language-outline"
      size={20}
      color={COLORS.primary}
    />
  </TouchableOpacity>

  {/* Logo */}
  <View style={styles.logoBadge}>
    <Image
      source={require('../assets/icons/app-logo.png')}
      style={styles.logo}
    />
  </View>

  {/* Heading */}
  <Text style={styles.title}>
    {t('intro.title')}
  </Text>

  <Text style={styles.titleAccent}>
    {t('intro.titleAccent')}
  </Text>

  {/* Description */}
  <Text style={styles.subtitle}>
    {t('intro.subtitle')}
  </Text>

</View>

      {/* =====================================================
          BOTTOM ACTION AREA
      ===================================================== */}

      <View style={styles.bottomSection}>
        <AnimatedGlowButton
          title={t('intro.getStarted')}
          onPress={() => navigation.navigate('HomeTabs')}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('SignUp')}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryText}>{t('intro.noAccount')}</Text>

          <Text style={styles.secondaryLink}>{t('intro.createOne')}</Text>

          <Icon
            name="chevron-forward"
            size={13}
            color="#F2D21B"
            style={styles.secondaryIcon}
          />
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  /* ==========================================================
     ROOT
  ========================================================== */

  container: {
    flex: 1,
    backgroundColor: '#140A20',
  },

  /* ==========================================================
     VIDEO
  ========================================================== */

  backgroundVideo: {
    ...StyleSheet.absoluteFillObject,

    width,
    height,
  },

  /* ==========================================================
     OVERLAY
  ========================================================== */

  overlay: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor: 'rgba(22, 10, 35, 0.25)',
  },

  /* ==========================================================
     MAIN CONTENT
  ========================================================== */
content: {
  flex: 1,
  position: 'relative',
  paddingHorizontal: 24,
  paddingTop: 40,
},

  /* ==========================================================
     LOGO
  ========================================================== */

  logoBadge: {
    width: s(64),
    height: s(64),

    borderRadius: s(20),

    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#F2D21B',

    shadowOffset: {
      width: 0,
      height: s(5),
    },

    shadowOpacity: 0.35,

    shadowRadius: s(10),

    elevation: 7,

    marginBottom: s(20),
  },

  logo: {
    width: s(64),
    height: s(64),

    resizeMode: 'contain',
  },

  /* ==========================================================
     TITLE
  ========================================================== */

  title: {
    color: '#FFFFFF',

    fontSize: fs(31, 26),

    fontWeight: '800',

    lineHeight: s(37),

    letterSpacing: -0.7,

    textShadowColor: 'rgba(0,0,0,0.30)',

    textShadowOffset: {
      width: 0,
      height: 2,
    },

    textShadowRadius: 5,
  },

  titleAccent: {
    color: '#F2D21B',

    fontSize: fs(36, 29),

    fontWeight: '900',

    lineHeight: s(42),

    letterSpacing: -0.8,

    marginTop: s(1),

    textShadowColor: 'rgba(0,0,0,0.30)',

    textShadowOffset: {
      width: 0,
      height: 2,
    },

    textShadowRadius: 5,
  },

  /* ==========================================================
     SUBTITLE
  ========================================================== */

  subtitle: {
    color: 'rgba(255,255,255,0.90)',

    fontSize: fs(13, 11),

    lineHeight: s(20),

    fontWeight: '500',

    maxWidth: s(335),

    marginTop: s(13),

    textShadowColor: 'rgba(0,0,0,0.35)',

    textShadowOffset: {
      width: 0,
      height: 1,
    },

    textShadowRadius: 4,
  },

  /* ==========================================================
     BOTTOM SECTION
  ========================================================== */

  bottomSection: {
    position: 'absolute',

    left: s(22),
    right: s(22),

    bottom: s(32),

    alignItems: 'center',
  },

  /* ==========================================================
     SECONDARY BUTTON — pushed down to clear AnimatedGlowButton's
     permanent halo overflow (it renders ~10px past its own box
     on each side since the halo is taller than the wrapper), and
     given a faint purple-tinted border so it echoes the glow
     button's neon palette instead of looking unrelated.
  ========================================================== */

  secondaryButton: {
    minHeight: s(45),

    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: s(20),

    marginTop: s(26),

    borderRadius: s(15),

    backgroundColor: 'rgba(255,255,255,0.14)',

    borderWidth: 1,

    borderColor: 'rgba(196,181,253,0.35)',

    shadowColor: '#000',

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.12,

    shadowRadius: 6,

  },

  secondaryText: {
    color: 'rgba(255,255,255,0.80)',

    fontSize: fs(11, 9),

    fontWeight: '500',
  },

  secondaryLink: {
    color: '#F2D21B',

    fontSize: fs(11, 9),

    fontWeight: '900',

    marginLeft: s(5),
  },

  secondaryIcon: {
    marginLeft: s(3),
  },
  languageButton: {
  position: 'absolute',
  top: 0,
  right: 0,

  width: 46,
  height: 46,
  borderRadius: 23,

  overflow: 'hidden',

  alignItems: 'center',
  justifyContent: 'center',

  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.65)',

  backgroundColor: 'rgba(255,255,255,0.18)',

  shadowColor: COLORS.primary,
  shadowOffset: {
    width: 0,
    height: 5,
  },
  shadowOpacity: 0.15,
  shadowRadius: 12,
  marginTop: 50,
  marginRight:10,
  
},

});