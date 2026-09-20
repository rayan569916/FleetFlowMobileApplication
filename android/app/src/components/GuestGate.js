import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/Ionicons';

import { COLORS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import useAuthToken from '../hooks/useAuthToken';

const GUEST_BACKGROUND = require('../assets/icons/bg-new.png');

export default function GuestGate({
  children,
  title,
  message,
  icon = 'lock-closed-outline',
}) {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthToken();

  const resolvedTitle = title ?? t('guestGate.title');
  const resolvedMessage = message ?? t('guestGate.message');

  /* ============================================================
     AUTH CHECK
  ============================================================ */

  if (isAuthenticated === null) {
    return (
      <View style={styles.loadingContainer}>
        <ImageBackground
          source={GUEST_BACKGROUND}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.backgroundOverlay} />

          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />
        </ImageBackground>
      </View>
    );
  }

  /* ============================================================
     GUEST SCREEN
  ============================================================ */

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <ImageBackground
          source={GUEST_BACKGROUND}
          style={styles.background}
          resizeMode="cover"
        >
          {/* Soft background overlay */}
          <View style={styles.backgroundOverlay} />

          {/* Main glass card */}
          <View style={styles.content}>

            {/* Lock icon */}
            <View style={styles.iconOuter}>
              <View style={styles.iconInner}>
                <Icon
                  name={icon}
                  size={38}
                  color="#6421B5"
                />
              </View>
            </View>

            {/* Gold accent */}
            <View style={styles.accentLine} />

            {/* Title */}
            <Text style={styles.title}>
              {resolvedTitle}
            </Text>

            {/* Message */}
            <Text style={styles.message}>
              {resolvedMessage}
            </Text>

            {/* Login button */}
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.88}
            >
              <Text style={styles.primaryBtnText}>
                {t('guestGate.login')}
              </Text>

              <View style={styles.arrowCircle}>
                <Icon
                  name="arrow-forward"
                  size={17}
                  color="#6421B5"
                />
              </View>
            </TouchableOpacity>

            {/* Sign up */}
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('SignUp')}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryBtnText}>
                {t('guestGate.noAccount')}{' '}
                <Text style={styles.link}>
                  {t('guestGate.createOne')}
                </Text>
              </Text>
            </TouchableOpacity>

          </View>
        </ImageBackground>
      </View>
    );
  }

  /* ============================================================
     AUTHENTICATED
  ============================================================ */

  return children;
}

const styles = StyleSheet.create({
  /* ============================================================
     SCREEN
  ============================================================ */

  container: {
    flex: 1,
    backgroundColor: '#F4EFFA',
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#F4EFFA',
  },

  background: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(245, 241, 252, 0.64)',
  },

  /* ============================================================
     GLASS CARD
  ============================================================ */

  content: {
    width: '88%',
    maxWidth: 390,

    alignItems: 'center',

    paddingHorizontal: 24,
    paddingVertical: 32,

    borderRadius: 28,

    backgroundColor: 'rgba(255,255,255,0.78)',

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.94)',

    shadowColor: '#6421B5',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.16,
    shadowRadius: 24,
  },

  /* ============================================================
     ICON
  ============================================================ */

  iconOuter: {
    width: 94,
    height: 94,

    borderRadius: 47,

    backgroundColor: 'rgba(242,210,27,0.16)',

    borderWidth: 1,
    borderColor: 'rgba(242,210,27,0.45)',

    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#F2D21B',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },

  iconInner: {
    width: 70,
    height: 70,

    borderRadius: 35,

    backgroundColor: 'rgba(255,255,255,0.94)',

    alignItems: 'center',
    justifyContent: 'center',

    borderWidth: 1,
    borderColor: 'rgba(100,33,181,0.10)',

    shadowColor: '#6421B5',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },

  /* ============================================================
     ACCENT
  ============================================================ */

  accentLine: {
    width: 42,
    height: 4,

    borderRadius: 2,

    backgroundColor: '#F2D21B',

    marginTop: 20,
    marginBottom: 14,
  },

  /* ============================================================
     TEXT
  ============================================================ */

  title: {
    color: '#32105F',

    fontSize: 23,
    fontWeight: '800',

    textAlign: 'center',

    marginBottom: 9,
  },

  message: {
    color: '#81778D',

    fontSize: 14,

    lineHeight: 21,

    textAlign: 'center',

    marginBottom: 24,

    paddingHorizontal: 8,
  },

  /* ============================================================
     LOGIN BUTTON
  ============================================================ */

  primaryBtn: {
    width: '100%',
    height: 54,

    borderRadius: 15,

    backgroundColor: '#6421B5',

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: 7,

    shadowColor: '#6421B5',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },

  primaryBtnText: {
    color: COLORS.white,

    fontSize: 15,

    fontWeight: '800',

    flex: 1,

    textAlign: 'center',

    marginLeft: 42,
  },

  arrowCircle: {
    width: 40,
    height: 40,

    borderRadius: 20,

    backgroundColor: '#F2D21B',

    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ============================================================
     SIGN UP
  ============================================================ */

  secondaryBtn: {
    marginTop: 18,

    paddingVertical: 5,
  },

  secondaryBtnText: {
    color: '#71677E',

    fontSize: 13.5,

    textAlign: 'center',
  },

  link: {
    color: '#6421B5',

    fontWeight: '800',
  },
});