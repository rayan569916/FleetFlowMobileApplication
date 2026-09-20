// screens/ForgotPasswordScreen.js

import React, { useState } from 'react';

import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
  ActivityIndicator,
  Dimensions,
  Image,
  ImageBackground,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

import { API_URL } from '@env';
import { useAlert } from '../context/AlertContext';

const { width, height } = Dimensions.get('window');

/* ============================================================
   DUMMY ASSETS
   ------------------------------------------------------------
   Replace these URLs with your actual assets later.

   Example:
   const LOGO_IMAGE = require('../assets/icons/app-logo.png');
   const BACKGROUND_IMAGE = require('../assets/icons/bg-new.png');
   ============================================================ */

const LOGO_IMAGE = require('../assets/icons/app-logo.png');

const BACKGROUND_IMAGE = require('../assets/icons/bg-new.png');

/* ============================================================
   DESIGN
   ============================================================ */

const PURPLE = '#6421B5';
const PURPLE_DARK = '#401B69';
const PURPLE_DEEP = '#32105F';

const GOLD = '#F2D21B';

const WHITE = '#FFFFFF';

const TEXT = '#24134F';
const MUTED = '#817A91';

const INPUT_BG = 'rgba(235,228,249,0.84)';

const BORDER = '#E2E8F0';

/* ============================================================
   SCALE
   ============================================================ */

const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);

/* ============================================================
   PASSWORD STRENGTH
   ============================================================ */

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
      labelKey: 'forgotPassword.passwordStrength.tooWeak',
      color: '#EF4444',
    };
  }

  if (score === 2) {
    return {
      score,
      labelKey: 'forgotPassword.passwordStrength.weak',
      color: '#F97316',
    };
  }

  if (score === 3) {
    return {
      score,
      labelKey: 'forgotPassword.passwordStrength.fair',
      color: '#F59E0B',
    };
  }

  if (score === 4) {
    return {
      score,
      labelKey: 'forgotPassword.passwordStrength.strong',
      color: '#84CC16',
    };
  }

  return {
    score,
    labelKey: 'forgotPassword.passwordStrength.veryStrong',
    color: '#10B981',
  };
};

const isStrongPassword = password =>
  getPasswordStrength(password).score >= 3;

/* ============================================================
   INPUT
   ============================================================ */

const InputField = ({
  icon,
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
  autoCapitalize = 'none',
  secure = false,
  showSecure = false,
  onToggleSecure,
}) => {
  return (
    <View style={styles.inputContainer}>

      <View style={styles.inputIcon}>
        <Icon
          name={icon}
          size={s(20)}
          color={PURPLE}
        />
      </View>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9992AB"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        secureTextEntry={secure && !showSecure}
      />

      {secure && (
        <TouchableOpacity
          onPress={onToggleSecure}
          style={styles.eyeButton}
          hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10,
          }}
        >
          <Icon
            name={
              showSecure
                ? 'eye-off-outline'
                : 'eye-outline'
            }
            size={s(21)}
            color={PURPLE}
          />
        </TouchableOpacity>
      )}

    </View>
  );
};

/* ============================================================
   RESET TOKEN INPUT
   ============================================================ */

const TokenInput = ({
  value,
  onChangeText,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.tokenContainer}>

      <View style={styles.tokenIcon}>
        <Icon
          name="key-outline"
          size={s(20)}
          color={PURPLE}
        />
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={styles.tokenInput}
        placeholder={t('forgotPassword.step2.tokenPlaceholder')}
        placeholderTextColor="#9992AB"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={6}
      />

    </View>
  );
};

/* ============================================================
   STEP INDICATOR
   ============================================================ */

const StepIndicator = ({ step }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.stepContainer}>

      {/* STEP 1 */}

      <View style={styles.stepItem}>

        <View
          style={[
            styles.stepCircle,
            step >= 1 && styles.stepCircleActive,
          ]}
        >
          {step > 1 ? (
            <Icon
              name="checkmark"
              size={s(13)}
              color={WHITE}
            />
          ) : (
            <Text
              style={[
                styles.stepNumber,
                step === 1 &&
                  styles.stepNumberActive,
              ]}
            >
              1
            </Text>
          )}
        </View>

        <Text
          style={[
            styles.stepText,
            step >= 1 &&
              styles.stepTextActive,
          ]}
        >
          {t('forgotPassword.steps.email')}
        </Text>

      </View>

      <View
        style={[
          styles.stepLine,
          step > 1 &&
            styles.stepLineActive,
        ]}
      />

      {/* STEP 2 */}

      <View style={styles.stepItem}>

        <View
          style={[
            styles.stepCircle,
            step >= 2 &&
              styles.stepCircleActive,
          ]}
        >
          <Text
            style={[
              styles.stepNumber,
              step === 2 &&
                styles.stepNumberActive,
            ]}
          >
            2
          </Text>
        </View>

        <Text
          style={[
            styles.stepText,
            step >= 2 &&
              styles.stepTextActive,
          ]}
        >
          {t('forgotPassword.steps.newPassword')}
        </Text>

      </View>

    </View>
  );
};

/* ============================================================
   MAIN SCREEN
   ============================================================ */

export default function ForgotPasswordScreen() {

  const navigation = useNavigation();
  const { t } = useTranslation();
  const { showAlert } = useAlert();

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const pwStrength =
    getPasswordStrength(newPassword);

  const showRules =
    newPassword.length > 0 &&
    !isStrongPassword(newPassword);

  /* ============================================================
     REQUEST TOKEN
     ============================================================ */

  const handleRequestToken = async () => {

    if (!email.trim()) {

      showAlert({
        title: t('forgotPassword.alerts.emailRequiredTitle'),
        message: t('forgotPassword.alerts.emailRequiredMessage'),
        type: 'error',
      });

      return;
    }

    setLoading(true);

    try {

      await axios.post(
        `${API_URL}/api/mobile/auth_mobile/forgot-password`,
        {
          email: email.trim().toLowerCase(),
        }
      );

      showAlert({
        title: t('forgotPassword.alerts.tokenSentTitle'),
        message: t('forgotPassword.alerts.tokenSentMessage'),
        type: 'success',
      });

      setStep(2);

    } catch (error) {

      showAlert({
        title: t('forgotPassword.alerts.unableToSendTitle'),
        message:
          error.response?.data?.message ||
          t('forgotPassword.alerts.unableToSendMessage'),
        type: 'error',
      });

    } finally {

      setLoading(false);

    }
  };

  /* ============================================================
     RESET PASSWORD
     ============================================================ */

  const handleResetPassword = async () => {

    if (
      !token ||
      !newPassword ||
      !confirmPassword
    ) {

      showAlert({
        title: t('forgotPassword.alerts.missingInfoTitle'),
        message:
          t('forgotPassword.alerts.missingInfoMessage'),
        type: 'error',
      });

      return;
    }

    if (!isStrongPassword(newPassword)) {

      showAlert({
        title: t('forgotPassword.alerts.weakPasswordTitle'),
        message:
          t('forgotPassword.alerts.weakPasswordMessage'),
        type: 'error',
      });

      return;
    }

    if (newPassword !== confirmPassword) {

      showAlert({
        title: t('forgotPassword.alerts.mismatchTitle'),
        message:
          t('forgotPassword.alerts.mismatchMessage'),
        type: 'error',
      });

      return;
    }

    setLoading(true);

    try {

      await axios.post(
        `${API_URL}/api/mobile/auth_mobile/reset-password`,
        {
          email: email.trim().toLowerCase(),
          token,
          new_password: newPassword,
        }
      );

      showAlert({
        title: t('forgotPassword.alerts.updatedTitle'),
        message:
          t('forgotPassword.alerts.updatedMessage'),
        type: 'success',

        onConfirm: () =>
          navigation.navigate('Login'),
      });

    } catch (error) {

      showAlert({
        title: t('forgotPassword.alerts.resetFailedTitle'),
        message:
          error.response?.data?.message ||
          t('forgotPassword.alerts.resetFailedMessage'),
        type: 'error',
      });

    } finally {

      setLoading(false);

    }
  };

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
                {t('forgotPassword.title')}
              </Text>

              <Text style={styles.topWelcomeSub}>
                {t('forgotPassword.subtitle')}
              </Text>

            </View>

            {/* ==================================================
                BRANDING
            ================================================== */}

            <View style={styles.brandSection}>

              <View style={styles.logoContainer}>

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
                MAIN CARD
            ================================================== */}

            <View style={styles.card}>

              <Text style={styles.cardTitle}>
                {step === 1
                  ? t('forgotPassword.step1.title')
                  : t('forgotPassword.step2.title')}
              </Text>

              <Text style={styles.cardDescription}>
                {step === 1
                  ? t('forgotPassword.step1.description')
                  : t('forgotPassword.step2.description')}
              </Text>

              {/* ==================================================
                  STEP INDICATOR
              ================================================== */}

              <StepIndicator step={step} />

              {/* ==================================================
                  STEP 1
              ================================================== */}

              {step === 1 ? (

                <>

                  <Text style={styles.fieldLabel}>
                    {t('forgotPassword.step1.accountEmail')}
                  </Text>

                  <InputField
                    icon="mail-outline"
                    placeholder={t('forgotPassword.step1.emailPlaceholder')}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                  />

                  {/* INFO */}

                  <View style={styles.infoBox}>

                    <Icon
                      name="information-circle-outline"
                      size={s(18)}
                      color={PURPLE}
                    />

                    <Text style={styles.infoText}>
                      {t('forgotPassword.step1.infoText')}
                    </Text>

                  </View>

                  {/* BUTTON */}

                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      loading &&
                        styles.buttonDisabled,
                    ]}
                    onPress={handleRequestToken}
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
                        <Text style={styles.primaryButtonText}>
                          {t('forgotPassword.step1.sendButton')}
                        </Text>

                        <Icon
                          name="arrow-forward"
                          size={s(22)}
                          color={WHITE}
                          style={styles.buttonArrow}
                        />
                      </>

                    )}

                  </TouchableOpacity>

                </>

              ) : (

                /* ==================================================
                   STEP 2
                ================================================== */

                <>

                  <View style={styles.tokenInfo}>

                    <Icon
                      name="mail-outline"
                      size={s(16)}
                      color={PURPLE}
                    />

                    <Text
                      style={styles.tokenInfoText}
                      numberOfLines={1}
                    >
                      {t('forgotPassword.step2.tokenSentTo', { email })}
                    </Text>

                  </View>

                  <Text style={styles.fieldLabel}>
                    {t('forgotPassword.step2.resetToken')}
                  </Text>

                  <TokenInput
                    value={token}
                    onChangeText={setToken}
                  />

                  <Text style={styles.fieldLabel}>
                    {t('forgotPassword.step2.newPassword')}
                  </Text>

                  <InputField
                    icon="lock-closed-outline"
                    placeholder={t('forgotPassword.step2.newPasswordPlaceholder')}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secure
                    showSecure={showPass}
                    onToggleSecure={() =>
                      setShowPass(
                        current => !current
                      )
                    }
                  />

                  {/* PASSWORD STRENGTH */}

                  {newPassword.length > 0 && (

                    <View style={styles.strengthWrap}>

                      <View style={styles.strengthBars}>

                        {[1, 2, 3, 4, 5].map(
                          index => (

                            <View
                              key={index}
                              style={[
                                styles.strengthBar,
                                {
                                  backgroundColor:
                                    index <=
                                    pwStrength.score
                                      ? pwStrength.color
                                      : '#DED8EB',
                                },
                              ]}
                            />

                          )
                        )}

                      </View>

                      <Text
                        style={[
                          styles.strengthLabel,
                          {
                            color:
                              pwStrength.color,
                          },
                        ]}
                      >
                        {pwStrength.labelKey ? t(pwStrength.labelKey) : ''}
                      </Text>

                    </View>

                  )}

                  {/* PASSWORD RULES */}

                  {showRules && (

                    <View style={styles.rulesCard}>

                      {[
                        {
                          ok:
                            newPassword.length >=
                            8,
                          label:
                            t('forgotPassword.rules.minLength'),
                        },
                        {
                          ok:
                            /[A-Z]/.test(
                              newPassword
                            ),
                          label:
                            t('forgotPassword.rules.uppercase'),
                        },
                        {
                          ok:
                            /[0-9]/.test(
                              newPassword
                            ),
                          label:
                            t('forgotPassword.rules.number'),
                        },
                        {
                          ok:
                            /[^A-Za-z0-9]/.test(
                              newPassword
                            ),
                          label:
                            t('forgotPassword.rules.specialChar'),
                        },
                      ].map((rule, index) => (

                        <View
                          key={index}
                          style={styles.ruleRow}
                        >

                          <View
                            style={[
                              styles.ruleDot,
                              {
                                backgroundColor:
                                  rule.ok
                                    ? '#10B981'
                                    : '#DED8EB',
                              },
                            ]}
                          >

                            {rule.ok && (
                              <Icon
                                name="checkmark"
                                size={s(9)}
                                color={WHITE}
                              />
                            )}

                          </View>

                          <Text
                            style={[
                              styles.ruleText,
                              rule.ok &&
                                styles.ruleTextOk,
                            ]}
                          >
                            {rule.label}
                          </Text>

                        </View>

                      ))}

                    </View>

                  )}

                  <Text style={styles.fieldLabel}>
                    {t('forgotPassword.step2.confirmPassword')}
                  </Text>

                  <InputField
                    icon="lock-closed-outline"
                    placeholder={t('forgotPassword.step2.confirmPasswordPlaceholder')}
                    value={confirmPassword}
                    onChangeText={
                      setConfirmPassword
                    }
                    secure
                    showSecure={showConfirm}
                    onToggleSecure={() =>
                      setShowConfirm(
                        current => !current
                      )
                    }
                  />

                  {/* BUTTON */}

                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      loading &&
                        styles.buttonDisabled,
                    ]}
                    onPress={handleResetPassword}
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
                        <Text style={styles.primaryButtonText}>
                          {t('forgotPassword.step2.updateButton')}
                        </Text>

                        <Icon
                          name="arrow-forward"
                          size={s(22)}
                          color={WHITE}
                          style={styles.buttonArrow}
                        />
                      </>

                    )}

                  </TouchableOpacity>

                </>

              )}

              {/* ==================================================
                  BOTTOM LOGIN
              ================================================== */}

              <View style={styles.loginRow}>

                <Text style={styles.loginText}>
                  {t('forgotPassword.rememberPassword')}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('Login')
                  }
                >
                  <Text style={styles.loginLink}>
                    {t('forgotPassword.signIn')}
                  </Text>
                </TouchableOpacity>

              </View>

            </View>

            <View style={styles.bottomSpacer} />

          </ScrollView>

        </KeyboardAvoidingView>

      </ImageBackground>

    </View>
  );
}

/* ============================================================
   STYLES
   ============================================================ */

const styles = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: '#ECE8FF',
  },

  background: {
    flex: 1,
    width: '100%',
    minHeight: height,
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor:
      'rgba(245,241,255,0.16)',
  },

  keyboard: {
    flex: 1,
  },

  scroll: {
    flexGrow: 1,
    paddingTop: s(25),
    paddingHorizontal: s(22),
    paddingBottom: s(35),
  },

  /* ==========================================================
     TOP WELCOME
     ========================================================== */

  topWelcome: {
    alignItems: 'flex-end',
    paddingRight: s(5),
    marginBottom: s(22),
  },

  topWelcomeTitle: {
    color: PURPLE_DEEP,
    fontSize: fs(17, 15),
    fontWeight: '900',
  },

  topWelcomeSub: {
    color: '#513B76',
    fontSize: fs(13, 11),
    fontWeight: '500',
    marginTop: s(4),
  },

  /* ==========================================================
     BRANDING
     ========================================================== */

  brandSection: {
    alignItems: 'center',
    marginBottom: s(22),
  },

  logoContainer: {
    width: s(105),
    height: s(105),
    borderRadius: s(26),

    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: GOLD,
    shadowOffset: {
      width: 0,
      height: s(7),
    },
    shadowOpacity: 0.28,
    shadowRadius: s(14),
    elevation: 9,
  },

  logo: {
    width: s(100),
    height: s(100),
    borderRadius: s(25),
  },

  brandTitle: {
    color: PURPLE_DARK,
    fontSize: fs(34, 29),
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: s(8),
  },

  cargoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  goldLine: {
    width: s(25),
    height: s(2),
    borderRadius: 2,
    backgroundColor: GOLD,
    marginHorizontal: s(7),
  },

  cargoText: {
    color: '#D89F00',
    fontSize: fs(25, 21),
    fontWeight: '900',
    letterSpacing: 1,
  },

  tagline: {
    color: PURPLE_DARK,
    fontSize: fs(10, 8),
    fontWeight: '700',
    letterSpacing: 2.5,
    marginTop: s(8),
  },

  /* ==========================================================
     MAIN CARD
     ========================================================== */

  card: {
    width: '100%',

    backgroundColor:
      'rgba(255,255,255,0.84)',

    borderRadius: s(30),

    borderWidth: 1,
    borderColor:
      'rgba(255,255,255,0.90)',

    paddingHorizontal: s(24),
    paddingTop: s(25),
    paddingBottom: s(25),

    shadowColor: PURPLE,

    shadowOffset: {
      width: 0,
      height: s(8),
    },

    shadowOpacity: 0.14,
    shadowRadius: s(22),

    elevation: 8,
  },

  cardTitle: {
    color: '#24104D',
    fontSize: fs(25, 22),
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  cardDescription: {
    color: '#817A91',
    fontSize: fs(13, 11),
    lineHeight: s(19),
    fontWeight: '500',
    marginTop: s(5),
    marginBottom: s(18),
  },

  /* ==========================================================
     STEPS
     ========================================================== */

  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: s(20),
  },

  stepItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepCircle: {
    width: s(28),
    height: s(28),
    borderRadius: s(14),

    backgroundColor:
      'rgba(100,33,181,0.10)',

    justifyContent: 'center',
    alignItems: 'center',

    borderWidth: 1,
    borderColor:
      'rgba(100,33,181,0.16)',
  },

  stepCircleActive: {
    backgroundColor: PURPLE,
    borderColor: PURPLE,
  },

  stepNumber: {
    color: '#948AA4',
    fontSize: fs(11, 9),
    fontWeight: '800',
  },

  stepNumberActive: {
    color: WHITE,
  },

  stepText: {
    color: '#9992AB',
    fontSize: fs(9, 8),
    fontWeight: '700',
    marginTop: s(4),
  },

  stepTextActive: {
    color: PURPLE,
  },

  stepLine: {
    width: s(45),
    height: s(2),

    backgroundColor:
      'rgba(100,33,181,0.12)',

    marginHorizontal: s(7),
    marginBottom: s(18),
  },

  stepLineActive: {
    backgroundColor: PURPLE,
  },

  /* ==========================================================
     FIELD LABEL
     ========================================================== */

  fieldLabel: {
    color: PURPLE_DARK,
    fontSize: fs(10, 8),
    fontWeight: '900',
    letterSpacing: 0.9,
    marginLeft: s(3),
    marginBottom: s(7),
  },

  /* ==========================================================
     INPUT
     ========================================================== */

  inputContainer: {
    height: s(58),
    width: '100%',

    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: INPUT_BG,

    borderRadius: s(16),

    marginBottom: s(12),

    paddingHorizontal: s(14),

    borderWidth: 1,
    borderColor:
      'rgba(255,255,255,0.45)',
  },

  inputIcon: {
    width: s(34),
    alignItems: 'flex-start',
    justifyContent: 'center',
  },

  input: {
    flex: 1,

    height: '100%',

    color: TEXT,

    fontSize: fs(14, 12),
    fontWeight: '500',

    paddingVertical: 0,
  },

  eyeButton: {
    width: s(32),
    height: '100%',

    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ==========================================================
     TOKEN
     ========================================================== */

  tokenContainer: {
    height: s(58),

    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor:
      'rgba(235,228,249,0.84)',

    borderRadius: s(16),

    borderWidth: 1.5,
    borderColor:
      'rgba(100,33,181,0.32)',

    marginBottom: s(12),

    paddingHorizontal: s(14),
  },

  tokenIcon: {
    width: s(34),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  tokenInput: {
    flex: 1,

    color: PURPLE,

    fontSize: fs(17, 15),
    fontWeight: '800',

    letterSpacing: 2,

    paddingVertical: 0,
  },

  /* ==========================================================
     INFO
     ========================================================== */

  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',

    backgroundColor:
      'rgba(237,233,254,0.88)',

    borderRadius: s(13),

    padding: s(12),

    marginBottom: s(16),

    borderWidth: 1,
    borderColor:
      'rgba(100,33,181,0.08)',
  },

  infoText: {
    flex: 1,

    color: PURPLE,

    fontSize: fs(10.5, 9),
    lineHeight: s(16),

    fontWeight: '500',

    marginLeft: s(8),
  },

  /* ==========================================================
     TOKEN INFO
     ========================================================== */

  tokenInfo: {
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor:
      'rgba(237,233,254,0.88)',

    borderRadius: s(12),

    paddingHorizontal: s(12),
    paddingVertical: s(10),

    marginBottom: s(16),
  },

  tokenInfoText: {
    flex: 1,

    color: PURPLE,

    fontSize: fs(10.5, 9),
    fontWeight: '600',

    marginLeft: s(7),
  },

  /* ==========================================================
     PASSWORD STRENGTH
     ========================================================== */

  strengthWrap: {
    flexDirection: 'row',
    alignItems: 'center',

    marginTop: -s(3),
    marginBottom: s(12),
  },

  strengthBars: {
    flexDirection: 'row',

    flex: 1,

    gap: s(4),

    marginRight: s(9),
  },

  strengthBar: {
    flex: 1,
    height: s(4),
    borderRadius: s(3),
  },

  strengthLabel: {
    minWidth: s(65),

    textAlign: 'right',

    fontSize: fs(9, 8),
    fontWeight: '800',
  },

  /* ==========================================================
     RULES
     ========================================================== */

  rulesCard: {
    backgroundColor:
      'rgba(255,255,255,0.76)',

    borderRadius: s(14),

    padding: s(13),

    marginTop: -s(2),
    marginBottom: s(13),

    borderWidth: 1,
    borderColor:
      'rgba(100,33,181,0.10)',

    flexDirection: 'row',
    flexWrap: 'wrap',

    gap: s(8),
  },

  ruleRow: {
    width: '46%',

    flexDirection: 'row',
    alignItems: 'center',
  },

  ruleDot: {
    width: s(16),
    height: s(16),
    borderRadius: s(8),

    justifyContent: 'center',
    alignItems: 'center',

    marginRight: s(6),
  },

  ruleText: {
    flex: 1,

    color: '#9992AB',

    fontSize: fs(9.5, 8),
    fontWeight: '500',
  },

  ruleTextOk: {
    color: '#10B981',
    fontWeight: '700',
  },

  /* ==========================================================
     PRIMARY BUTTON
     ========================================================== */

  primaryButton: {
    height: s(58),

    borderRadius: s(30),

    backgroundColor: PURPLE,

    flexDirection: 'row',

    justifyContent: 'center',
    alignItems: 'center',

    marginTop: s(3),

    shadowColor: PURPLE,

    shadowOffset: {
      width: 0,
      height: s(8),
    },

    shadowOpacity: 0.38,
    shadowRadius: s(14),

    elevation: 8,
  },

  buttonDisabled: {
    opacity: 0.72,
  },

  primaryButtonText: {
    color: WHITE,

    fontSize: fs(15.5, 14),

    fontWeight: '900',

    letterSpacing: 0.2,
  },

  buttonArrow: {
    marginLeft: s(15),
  },

  /* ==========================================================
     BOTTOM LOGIN
     ========================================================== */

  loginRow: {
    flexDirection: 'row',

    justifyContent: 'center',
    alignItems: 'center',

    marginTop: s(19),
  },

  loginText: {
    color: '#675E78',

    fontSize: fs(11, 9),

    fontWeight: '500',
  },

  loginLink: {
    color: PURPLE,

    fontSize: fs(12, 10),

    fontWeight: '900',

    marginLeft: s(5),
  },

  bottomSpacer: {
    height: s(30),
  },

});