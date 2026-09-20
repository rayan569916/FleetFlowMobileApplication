// screens/SignupScreen.js

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Animated,
  ActivityIndicator,
  Dimensions,
  Modal,
  Linking,
  Image,
  ImageBackground,
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';

import { API_URL } from '@env';
import { COLORS } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

const { width, height } = Dimensions.get('window');

const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);

/* ============================================================
   ASSETS

   Replace these with your real assets.
   ============================================================ */

const LOGO_IMAGE = require('../assets/icons/app-logo.png');
const BACKGROUND_IMAGE = require('../assets/icons/bg-new.png');

/* ============================================================
   COLORS
   ============================================================ */

const PURPLE = '#6421B5';
const PURPLE_DARK = '#401B69';
const PURPLE_DEEP = '#32105F';

const GOLD = '#F2D21B';

const WHITE = '#FFFFFF';

const TEXT = '#24134F';
const MUTED = '#77718A';

const INPUT_BG = 'rgba(235,228,249,0.82)';

/* ============================================================
   VALIDATION
   ============================================================ */

const validateEmail = email => {
  const re = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  return re.test(email.trim());
};

const validatePhone = phone => {
  const re = /^\+?[\d\s\-]{7,15}$/;
  return re.test(phone.trim());
};

const getPasswordStrength = password => {
  if (!password) {
    return {
      score: 0,
      labelKey: '',
      color: 'transparent',
    };
  }

  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) {
    return {
      score,
      labelKey: 'signup.passwordStrength.tooWeak',
      color: '#EF4444',
    };
  }

  if (score === 2) {
    return {
      score,
      labelKey: 'signup.passwordStrength.weak',
      color: '#F97316',
    };
  }

  if (score === 3) {
    return {
      score,
      labelKey: 'signup.passwordStrength.fair',
      color: '#F59E0B',
    };
  }

  if (score === 4) {
    return {
      score,
      labelKey: 'signup.passwordStrength.strong',
      color: '#84CC16',
    };
  }

  return {
    score,
    labelKey: 'signup.passwordStrength.veryStrong',
    color: '#10B981',
  };
};

const isStrongPassword = password =>
  getPasswordStrength(password).score >= 3;

/* ============================================================
   INPUT
   ============================================================ */

const SignupInput = ({
  icon,
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
  autoCapitalize = 'none',
  secureTextEntry = false,
  showPassword = false,
  onTogglePassword,
}) => {
  return (
    <View style={styles.inputContainer}>

      <View style={styles.inputIcon}>
        <Icon
          name={icon}
          size={s(19)}
          color={PURPLE}
        />
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9992AB"
        secureTextEntry={secureTextEntry && !showPassword}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        style={styles.input}
      />

      {secureTextEntry && (
        <TouchableOpacity
          onPress={onTogglePassword}
          style={styles.passwordToggle}
          hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10,
          }}
        >
          <Icon
            name={
              showPassword
                ? 'eye-off-outline'
                : 'eye-outline'
            }
            size={s(19)}
            color={PURPLE}
          />
        </TouchableOpacity>
      )}

    </View>
  );
};

/* ============================================================
   MAIN
   ============================================================ */

export default function SignupScreen({ navigation, route }) {

  const { t } = useTranslation();
  const { showAlert } = useAlert();

  const [form, setForm] = useState({
    name: route.params?.name || '',
    email: route.params?.email || '',
    phone: route.params?.phone || '',
    password: route.params?.password || '',
    confirmPassword: route.params?.confirmPassword || '',
  });

  const [location, setLocation] = useState(
    route.params?.selectedLocation || null
  );

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  const [termsVisible, setTermsVisible] = useState(false);
  const [termsContent, setTermsContent] = useState('terms');

  const shake = useRef(
    new Animated.Value(0)
  ).current;

  /* ============================================================
     ROUTE PARAMETER SYNC
     ============================================================ */

  useEffect(() => {
    if (!route.params) return;

    const p = route.params;

    setForm(current => ({
      ...current,
      name: p.name ?? current.name,
      email: p.email ?? current.email,
      phone: p.phone ?? current.phone,
      password: p.password ?? current.password,
      confirmPassword:
        p.confirmPassword ?? current.confirmPassword,
    }));

    if (p.selectedLocation) {
      setLocation(p.selectedLocation);
    }
  }, [route.params]);

  /* ============================================================
     VALIDATION
     ============================================================ */

  const validate = (field, value) => {

    const errs = {
      ...errors,
    };

    switch (field) {

      case 'name':
        errs.name =
          value.trim().length < 2
            ? t('signup.validation.nameMinLength')
            : '';
        break;

      case 'email':
        errs.email =
          !validateEmail(value)
            ? t('signup.validation.invalidEmail')
            : '';
        break;

      case 'phone':
        errs.phone =
          !validatePhone(value)
            ? t('signup.validation.invalidPhone')
            : '';
        break;

      case 'password':

        errs.password =
          !isStrongPassword(value)
            ? t('signup.validation.weakPassword')
            : '';

        if (form.confirmPassword) {
          errs.confirmPassword =
            value !== form.confirmPassword
              ? t('signup.validation.passwordMismatch')
              : '';
        }

        break;

      case 'confirmPassword':

        errs.confirmPassword =
          value !== form.password
            ? t('signup.validation.passwordMismatch')
            : '';

        break;

      default:
        break;
    }

    setErrors(errs);

    return errs;
  };

  const handleChange = (field, value) => {

    setForm(current => ({
      ...current,
      [field]: value,
    }));

    if (touched[field]) {
      validate(field, value);
    }
  };

  const handleBlur = field => {

    setTouched(current => ({
      ...current,
      [field]: true,
    }));

    validate(field, form[field]);
  };

  /* ============================================================
     SHAKE
     ============================================================ */

  const triggerShake = () => {

    Animated.sequence([
      Animated.timing(shake, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),

      Animated.timing(shake, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),

      Animated.timing(shake, {
        toValue: 6,
        duration: 50,
        useNativeDriver: true,
      }),

      Animated.timing(shake, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  };

  /* ============================================================
     LOCATION
     ============================================================ */

  const getLocationLabel = () => {

    if (!location) {
      return t('signup.tapToSetLocation');
    }

    if (location.address) {
      return location.address;
    }

    if (location.latitude != null) {
      return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
    }

    return t('signup.locationSelected');
  };

  /* ============================================================
     SIGN UP
     ============================================================ */

  const handleSignup = async () => {

    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
    });

    const validationErrors = {

      name:
        form.name.trim().length < 2
          ? t('signup.validation.nameMinLength')
          : '',

      email:
        !validateEmail(form.email)
          ? t('signup.validation.invalidEmail')
          : '',

      phone:
        !validatePhone(form.phone)
          ? t('signup.validation.invalidPhone')
          : '',

      password:
        !isStrongPassword(form.password)
          ? t('signup.validation.weakPassword')
          : '',

      confirmPassword:
        form.password !== form.confirmPassword
          ? t('signup.validation.passwordMismatch')
          : '',
    };

    setErrors(validationErrors);

    const hasErrors = Object.values(validationErrors)
      .some(error => error !== '');

    if (hasErrors || !location) {

      triggerShake();

      if (!location) {
        showAlert({
          title: t('signup.validation.locationRequiredTitle'),
          message: t('signup.validation.locationRequiredMessage'),
          type: 'warning',
        });
      }

      return;
    }

    setLoading(true);

    try {

      const response = await axios.post(
        `${API_URL}/api/mobile/auth_mobile/register`,
        {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,

          lat: location.latitude,
          lng: location.longitude,
          address: location.address,
          place_id: location.placeId,
        }
      );

      if (response.data?.token) {

        await AsyncStorage.setItem(
          'token',
          response.data.token
        );
      }

      showAlert({
        title: t('signup.welcomeAboardTitle'),
        message:
          response.data.message ||
          t('signup.welcomeAboardMessage'),
        type: 'success',

        onConfirm: () =>
          navigation.navigate('HomeTabs'),
      });

    } catch (error) {

      const message =
        error.response?.data?.message ||
        t('signup.networkErrorMessage');

      showAlert({
        title: t('signup.registrationFailedTitle'),
        message,
        type: 'error',
      });

    } finally {
      setLoading(false);
    }
  };

  const pwStrength = getPasswordStrength(form.password);

  /* ============================================================
     RENDER
     ============================================================ */

  return (
    <View style={styles.root}>

      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      <ImageBackground
        source={BACKGROUND_IMAGE}
        style={styles.background}
        resizeMode="cover"
      >

        <View style={styles.backgroundOverlay} />

        <KeyboardAvoidingView
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : 'height'
          }
          style={styles.keyboard}
        >

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scroll}
          >

            {/* ==================================================
                TOP WELCOME
            ================================================== */}

            <View style={styles.topWelcome}>

              <Text style={styles.topWelcomeTitle}>
                {t('signup.createAccount')}
              </Text>

              <Text style={styles.topWelcomeSub}>
                {t('signup.joinUs')}
              </Text>

            </View>

            {/* ==================================================
                BRANDING
            ================================================== */}

            <View style={styles.brandSection}>

              <View style={styles.logoGlow}>

                <Image
                  source={LOGO_IMAGE}
                  style={styles.logo}
                  resizeMode="contain"
                />

              </View>

              <Text style={styles.brandTitle}>
                {t('home.brand.captain')}
              </Text>

              <View style={styles.cargoRow}>

                <View style={styles.goldLine} />

                <Text style={styles.cargoText}>
                  {t('home.brand.cargo')}
                </Text>

                <View style={styles.goldLine} />

              </View>

              <Text style={styles.tagline}>
                {t('home.brand.tagline')}
              </Text>

            </View>

            {/* ==================================================
                SIGNUP CARD
            ================================================== */}

            <Animated.View
              style={[
                styles.signupCard,
                {
                  transform: [
                    {
                      translateX: shake,
                    },
                  ],
                },
              ]}
            >

              {/* ==================================================
                  PERSONAL DETAILS
              ================================================== */}

              <View style={styles.sectionLabelRow}>

                <Icon
                  name="person-outline"
                  size={s(14)}
                  color={PURPLE}
                />

                <Text style={styles.sectionLabel}>
                  {t('signup.personalDetails')}
                </Text>

              </View>

              <SignupInput
                icon="person-outline"
                placeholder={t('signup.fullNamePlaceholder')}
                value={form.name}
                onChangeText={value =>
                  handleChange('name', value)
                }
                keyboardType="default"
                autoCapitalize="words"
              />

              {touched.name && errors.name ? (
                <Text style={styles.errorText}>
                  {errors.name}
                </Text>
              ) : null}

              <SignupInput
                icon="mail-outline"
                placeholder={t('signup.emailPlaceholder')}
                value={form.email}
                onChangeText={value =>
                  handleChange('email', value)
                }
                keyboardType="email-address"
              />

              {touched.email && errors.email ? (
                <Text style={styles.errorText}>
                  {errors.email}
                </Text>
              ) : null}

              <SignupInput
                icon="call-outline"
                placeholder={t('signup.phonePlaceholder')}
                value={form.phone}
                onChangeText={value =>
                  handleChange('phone', value)
                }
                keyboardType="phone-pad"
              />

              {touched.phone && errors.phone ? (
                <Text style={styles.errorText}>
                  {errors.phone}
                </Text>
              ) : null}

              {/* ==================================================
                  SECURITY
              ================================================== */}

              <View style={styles.sectionLabelRow}>

                <Icon
                  name="lock-closed-outline"
                  size={s(14)}
                  color={PURPLE}
                />

                <Text style={styles.sectionLabel}>
                  {t('signup.security')}
                </Text>

              </View>

              <SignupInput
                icon="lock-closed-outline"
                placeholder={t('signup.passwordPlaceholder')}
                value={form.password}
                onChangeText={value =>
                  handleChange('password', value)
                }
                secureTextEntry
                showPassword={showPass}
                onTogglePassword={() =>
                  setShowPass(value => !value)
                }
              />

              {touched.password && errors.password ? (
                <Text style={styles.errorText}>
                  {errors.password}
                </Text>
              ) : null}

              {/* Password strength */}

              {form.password.length > 0 && (

                <View style={styles.strengthWrap}>

                  <View style={styles.strengthBars}>

                    {[1, 2, 3, 4, 5].map(index => (

                      <View
                        key={index}
                        style={[
                          styles.strengthBar,
                          {
                            backgroundColor:
                              index <= pwStrength.score
                                ? pwStrength.color
                                : '#DED8EB',
                          },
                        ]}
                      />

                    ))}

                  </View>

                  <Text
                    style={[
                      styles.strengthLabel,
                      {
                        color: pwStrength.color,
                      },
                    ]}
                  >
                    {pwStrength.labelKey ? t(pwStrength.labelKey) : ''}
                  </Text>

                </View>
              )}

              <SignupInput
                icon="lock-closed-outline"
                placeholder={t('signup.confirmPasswordPlaceholder')}
                value={form.confirmPassword}
                onChangeText={value =>
                  handleChange(
                    'confirmPassword',
                    value
                  )
                }
                secureTextEntry
                showPassword={showConfirm}
                onTogglePassword={() =>
                  setShowConfirm(value => !value)
                }
              />

              {touched.confirmPassword &&
              errors.confirmPassword ? (
                <Text style={styles.errorText}>
                  {errors.confirmPassword}
                </Text>
              ) : null}

              {/* ==================================================
                  LOCATION
              ================================================== */}

              <View style={styles.sectionLabelRow}>

                <Icon
                  name="location-outline"
                  size={s(14)}
                  color={PURPLE}
                />

                <Text style={styles.sectionLabel}>
                  {t('signup.deliveryLocation')}
                </Text>

              </View>

              <TouchableOpacity
                style={[
                  styles.locationButton,
                  location &&
                    styles.locationButtonActive,
                ]}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate(
                    'MapPicker',
                    {
                      name: form.name,
                      email: form.email,
                      phone: form.phone,
                      password: form.password,
                      confirmPassword:
                        form.confirmPassword,
                      existingLocation: location,
                      returnTo: 'SignUp',
                    }
                  )
                }
              >

                <View
                  style={[
                    styles.locationIcon,
                    location &&
                      styles.locationIconActive,
                  ]}
                >
                  <Icon
                    name="location"
                    size={s(16)}
                    color={
                      location
                        ? WHITE
                        : PURPLE
                    }
                  />
                </View>

                <View style={styles.locationText}>

                  <Text style={styles.locationTitle}>
                    {location
                      ? t('signup.locationSelected')
                      : t('signup.setYourLocation')}
                  </Text>

                  <Text
                    style={[
                      styles.locationAddress,
                      !location &&
                        styles.locationAddressMuted,
                    ]}
                    numberOfLines={1}
                  >
                    {getLocationLabel()}
                  </Text>

                </View>

                <View
                  style={[
                    styles.locationArrow,
                    location &&
                      styles.locationArrowActive,
                  ]}
                >
                  <Icon
                    name={
                      location
                        ? 'checkmark'
                        : 'chevron-forward'
                    }
                    size={s(15)}
                    color={
                      location
                        ? WHITE
                        : PURPLE
                    }
                  />
                </View>

              </TouchableOpacity>

              {/* ==================================================
                  CREATE ACCOUNT BUTTON
              ================================================== */}

              <Animated.View
                style={{
                  transform: [
                    {
                      scale: loading ? 0.99 : 1,
                    },
                  ],
                }}
              >

                <TouchableOpacity
                  style={[
                    styles.createButton,
                    loading &&
                      styles.createButtonDisabled,
                  ]}
                  onPress={handleSignup}
                  disabled={loading}
                  activeOpacity={0.88}
                >

                  {loading ? (

                    <ActivityIndicator
                      color={WHITE}
                      size="small"
                    />

                  ) : (

                    <>
                      <Text style={styles.createButtonText}>
                        {t('signup.createAccountButton')}
                      </Text>

                      <Icon
                        name="arrow-forward"
                        size={s(19)}
                        color={WHITE}
                        style={styles.createArrow}
                      />
                    </>

                  )}

                </TouchableOpacity>

              </Animated.View>

              {/* ==================================================
                  TERMS
              ================================================== */}

              <Text style={styles.termsText}>

                {t('signup.termsPrefix')}

                <Text
                  style={styles.termsLink}
                  onPress={() => {
                    setTermsContent('terms');
                    setTermsVisible(true);
                  }}
                >
                  {t('signup.termsOfService')}
                </Text>

                {t('signup.termsAnd')}

                <Text
                  style={styles.termsLink}
                  onPress={() => {
                    setTermsContent('privacy');
                    setTermsVisible(true);
                  }}
                >
                  {t('signup.privacyPolicy')}
                </Text>

              </Text>

              {/* ==================================================
                  SIGN IN
              ================================================== */}

              <View style={styles.signinRow}>

                <Text style={styles.signinText}>
                  {t('signup.alreadyHaveAccount')}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('Login')
                  }
                >

                  <Text style={styles.signinLink}>
                    {t('signup.signIn')}
                  </Text>

                </TouchableOpacity>

              </View>

            </Animated.View>

            <View style={styles.bottomSpacer} />

          </ScrollView>

        </KeyboardAvoidingView>

        {/* ======================================================
            TERMS MODAL
        ====================================================== */}

        <Modal
          visible={termsVisible}
          animationType="slide"
          transparent
          onRequestClose={() =>
            setTermsVisible(false)
          }
        >

          <View style={styles.modalOverlay}>

            <View style={styles.modalSheet}>

              <View style={styles.modalHeader}>

                <View style={styles.modalDragBar} />

                <View style={styles.modalTitleRow}>

                  <Icon
                    name={
                      termsContent === 'terms'
                        ? 'document-text-outline'
                        : 'shield-checkmark-outline'
                    }
                    size={s(22)}
                    color={PURPLE}
                  />

                  <Text style={styles.modalTitle}>
                    {termsContent === 'terms'
                      ? t('signup.termsOfService')
                      : t('signup.privacyPolicy')}
                  </Text>

                </View>

              </View>

              <ScrollView
                style={styles.modalBody}
                showsVerticalScrollIndicator={false}
              >

                {termsContent === 'terms' ? (

                  <>
                    <Text style={styles.modalSection}>
                      {t('signup.terms.section1Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.terms.section1Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.terms.section2Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.terms.section2Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.terms.section3Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.terms.section3Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.terms.section4Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.terms.section4Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.terms.section5Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.terms.section5Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.terms.section6Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.terms.section6Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.terms.section7Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.terms.section7Body')}

                      <Text
                        style={styles.modalLink}
                        onPress={() =>
                          Linking.openURL(
                            'mailto:info@captaintechnologies.info'
                          )
                        }
                      >
                        info@captaintechnologies.info
                      </Text>
                    </Text>
                  </>

                ) : (

                  <>
                    <Text style={styles.modalSection}>
                      {t('signup.privacy.section1Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.privacy.section1Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.privacy.section2Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.privacy.section2Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.privacy.section3Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.privacy.section3Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.privacy.section4Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.privacy.section4Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.privacy.section5Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.privacy.section5Body')}
                    </Text>

                    <Text style={styles.modalSection}>
                      {t('signup.privacy.section6Title')}
                    </Text>

                    <Text style={styles.modalText}>
                      {t('signup.privacy.section6Body')}

                      <Text
                        style={styles.modalLink}
                        onPress={() =>
                          Linking.openURL(
                            'mailto:info@captaintechnologies.info'
                          )
                        }
                      >
                        info@captaintechnologies.info
                      </Text>
                    </Text>
                  </>

                )}

              </ScrollView>

              <TouchableOpacity
                style={styles.modalClose}
                onPress={() =>
                  setTermsVisible(false)
                }
              >
                <Text style={styles.modalCloseText}>
                  {t('signup.gotIt')}
                </Text>
              </TouchableOpacity>

            </View>

          </View>

        </Modal>

      </ImageBackground>

    </View>
  );
}

/* ============================================================
   STYLES — compacted to reduce overall scroll height. Every
   vertical margin, padding, and control height below was
   reduced from the original; horizontal sizing and all colors/
   logic are untouched.
   ============================================================ */

const styles = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: '#EDE9FE',
  },

  background: {
    flex: 1,
    width: '100%',
    minHeight: height,
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(245,241,255,0.16)',
  },

  keyboard: {
    flex: 1,
  },

  scroll: {
    flexGrow: 1,
    paddingTop: s(14),
    paddingHorizontal: s(22),
    paddingBottom: s(20),
  },

  /* ==========================================================
     TOP WELCOME
     ========================================================== */

  topWelcome: {
    alignItems: 'flex-end',
    paddingTop: s(20),
    paddingRight: s(5),
    marginBottom: s(10),
  },

  topWelcomeTitle: {
    color: PURPLE_DEEP,
    fontSize: fs(16, 14),
    fontWeight: '900',
  },

  topWelcomeSub: {
    color: '#513B76',
    fontSize: fs(12, 10),
    fontWeight: '500',
    marginTop: s(2),
  },

  /* ==========================================================
     BRAND — logo and spacing shrunk since this is the single
     biggest contributor to scroll height
     ========================================================== */

  brandSection: {
    alignItems: 'center',
    marginBottom: s(12),
  },

  logoGlow: {
    width: s(116),
    height: s(116),
    borderRadius: s(18),
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: GOLD,
    shadowOffset: {
      width: 0,
      height: s(5),
    },
    shadowOpacity: 0.28,
    shadowRadius: s(10),
    elevation: 7,
  },

  logo: {
    width: s(103),
    height: s(103),
    borderRadius: s(15),
  },

  brandTitle: {
    color: PURPLE_DARK,
    fontSize: fs(22, 19),
    fontWeight: '900',
    letterSpacing: 1.3,
    marginTop: s(5),
  },

  cargoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: s(1),
  },

  goldLine: {
    width: s(18),
    height: s(2),
    backgroundColor: GOLD,
    marginHorizontal: s(6),
    borderRadius: 2,
  },

  cargoText: {
    color: '#D89F00',
    fontSize: fs(16, 14),
    fontWeight: '900',
    letterSpacing: 1,
  },

  tagline: {
    color: PURPLE_DARK,
    fontSize: fs(8.5, 7),
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: s(5),
  },

  /* ==========================================================
     SIGNUP CARD
     ========================================================== */

  signupCard: {
    width: '100%',

    backgroundColor: 'rgba(255,255,255,0.84)',

    borderRadius: s(24),

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.90)',

    paddingHorizontal: s(20),
    paddingTop: s(16),
    paddingBottom: s(16),

    shadowColor: PURPLE,

    shadowOffset: {
      width: 0,
      height: s(6),
    },

    shadowOpacity: 0.14,
    shadowRadius: s(16),

    elevation: 8,
  },

  signupTitle: {
    color: '#24104D',
    fontSize: fs(19, 17),
    fontWeight: '900',
    letterSpacing: -0.4,
  },

  signupDescription: {
    color: '#817A91',
    fontSize: fs(11.5, 10),
    lineHeight: s(16),
    fontWeight: '500',
    marginTop: s(3),
    marginBottom: s(12),
  },

  /* ==========================================================
     SECTION
     ========================================================== */

  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: s(2),
    marginBottom: s(6),
  },

  sectionLabel: {
    color: PURPLE_DARK,
    fontSize: fs(10, 8),
    fontWeight: '900',
    marginLeft: s(6),
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },

  /* ==========================================================
     INPUT
     ========================================================== */

  inputContainer: {
    height: s(48),
    width: '100%',

    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: INPUT_BG,

    borderRadius: s(14),

    marginBottom: s(8),

    paddingHorizontal: s(12),

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },

  inputIcon: {
    width: s(30),
    alignItems: 'flex-start',
    justifyContent: 'center',
  },

  input: {
    flex: 1,
    height: '100%',

    color: TEXT,

    fontSize: fs(13, 11),
    fontWeight: '500',

    paddingVertical: 0,
  },

  passwordToggle: {
    width: s(30),
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorText: {
    color: '#EF4444',
    fontSize: fs(9, 8),
    fontWeight: '600',
    marginTop: -s(4),
    marginBottom: s(6),
    marginLeft: s(5),
  },

  /* ==========================================================
     PASSWORD STRENGTH
     ========================================================== */

  strengthWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -s(2),
    marginBottom: s(8),
  },

  strengthBars: {
    flexDirection: 'row',
    flex: 1,
    gap: s(4),
    marginRight: s(8),
  },

  strengthBar: {
    flex: 1,
    height: s(4),
    borderRadius: s(3),
  },

  strengthLabel: {
    fontSize: fs(9, 8),
    fontWeight: '800',
    minWidth: s(60),
    textAlign: 'right',
  },

  /* ==========================================================
     LOCATION
     ========================================================== */

  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: INPUT_BG,

    borderRadius: s(14),

    minHeight: s(54),

    paddingHorizontal: s(10),

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',

    marginBottom: s(12),
  },

  locationButtonActive: {
    borderColor: 'rgba(16,185,129,0.5)',
    backgroundColor: 'rgba(240,253,244,0.88)',
  },

  locationIcon: {
    width: s(34),
    height: s(34),
    borderRadius: s(11),

    backgroundColor: 'rgba(100,33,181,0.10)',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: s(9),
  },

  locationIconActive: {
    backgroundColor: '#10B981',
  },

  locationText: {
    flex: 1,
  },

  locationTitle: {
    color: TEXT,
    fontSize: fs(10.5, 9),
    fontWeight: '800',
    marginBottom: s(2),
  },

  locationAddress: {
    color: '#817A91',
    fontSize: fs(9.5, 8),
    fontWeight: '500',
  },

  locationAddressMuted: {
    color: '#9992AB',
  },

  locationArrow: {
    width: s(28),
    height: s(28),
    borderRadius: s(10),

    backgroundColor: 'rgba(100,33,181,0.10)',

    alignItems: 'center',
    justifyContent: 'center',
  },

  locationArrowActive: {
    backgroundColor: '#10B981',
  },

  /* ==========================================================
     CREATE BUTTON
     ========================================================== */

  createButton: {
    height: s(50),

    borderRadius: s(25),

    backgroundColor: PURPLE,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: PURPLE,

    shadowOffset: {
      width: 0,
      height: s(6),
    },

    shadowOpacity: 0.36,
    shadowRadius: s(10),

    elevation: 8,
  },

  createButtonDisabled: {
    opacity: 0.72,
  },

  createButtonText: {
    color: WHITE,
    fontSize: fs(14.5, 13),
    fontWeight: '900',
    letterSpacing: 0.2,
  },

  createArrow: {
    marginLeft: s(14),
  },

  /* ==========================================================
     TERMS
     ========================================================== */

  termsText: {
    textAlign: 'center',
    color: MUTED,
    fontSize: fs(9, 8),
    lineHeight: s(13),
    marginTop: s(10),
  },

  termsLink: {
    color: PURPLE,
    fontWeight: '800',
  },

  /* ==========================================================
     SIGN IN
     ========================================================== */

  signinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: s(10),
  },

  signinText: {
    color: '#675E78',
    fontSize: fs(10.5, 9),
    fontWeight: '500',
  },

  signinLink: {
    color: PURPLE,
    fontSize: fs(11.5, 10),
    fontWeight: '900',
    marginLeft: s(5),
  },

  bottomSpacer: {
    height: s(14),
  },

  /* ==========================================================
     MODAL
     ========================================================== */

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },

  modalSheet: {
    backgroundColor: WHITE,

    borderTopLeftRadius: s(30),
    borderTopRightRadius: s(30),

    height: '80%',

    paddingHorizontal: s(22),
    paddingTop: s(12),

    paddingBottom:
      Platform.OS === 'ios'
        ? s(40)
        : s(20),

    shadowColor: '#000',

    shadowOffset: {
      width: 0,
      height: -6,
    },

    shadowOpacity: 0.1,
    shadowRadius: 16,

    elevation: 20,
  },

  modalHeader: {
    alignItems: 'center',
    marginBottom: s(20),
  },

  modalDragBar: {
    width: s(40),
    height: s(5),
    backgroundColor: '#E2E8F0',
    borderRadius: s(3),
    marginBottom: s(16),
  },

  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  modalTitle: {
    fontSize: fs(20, 17),
    fontWeight: '800',
    color: TEXT,
    marginLeft: s(8),
  },

  modalBody: {
    flex: 1,
  },

  modalSection: {
    fontSize: fs(15, 13),
    fontWeight: '700',
    color: PURPLE,
    marginTop: s(20),
    marginBottom: s(8),
  },

  modalText: {
    fontSize: fs(14, 12),
    color: '#5D5670',
    lineHeight: s(22),
  },

  modalLink: {
    color: PURPLE,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },

  modalClose: {
    backgroundColor: '#F1F5F9',
    borderRadius: s(16),
    height: s(56),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: s(16),
  },

  modalCloseText: {
    color: PURPLE,
    fontSize: fs(16, 14),
    fontWeight: '800',
  },

});