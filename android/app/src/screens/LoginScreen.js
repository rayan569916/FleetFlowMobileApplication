// screens/LoginScreen.js

import React, { useState, useRef } from 'react';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';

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
  Image,
  ImageBackground,
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';

import { useAlert } from '../context/AlertContext';


/* ============================================================
   SCREEN
============================================================ */

const { width, height } = Dimensions.get('window');

const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);
const fs = (value, min = 9) => Math.max(s(value), min);


/* ============================================================
   REPLACE THESE WITH YOUR REAL ASSETS
============================================================ */

/*
  You said you already have the logo and background.

  Replace these URLs with your actual image URLs.

  You can also replace them with require(...) later:

  const LOGO_IMAGE = require('../assets/icons/...');
  const BACKGROUND_IMAGE = require('../assets/icons/...');
*/

const LOGO_IMAGE = require('../assets/icons/app-logo.png');

const BACKGROUND_IMAGE = require('../assets/icons/bg-new.png');



/* ============================================================
   COLORS
============================================================ */

const PURPLE = '#6421B5';
const PURPLE_DARK = '#401B69';
const PURPLE_DEEP = '#32105F';

const PURPLE_LIGHT = '#EDE9FE';

const GOLD = '#F2D21B';

const WHITE = '#FFFFFF';

const TEXT = '#24134F';
const MUTED = '#77718A';

const INPUT_BG = 'rgba(235,228,249,0.82)';
const GLASS_BG = 'rgba(255,255,255,0.82)';


/* ============================================================
   INPUT
============================================================ */

const LoginInput = ({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  showPassword = false,
  onTogglePassword,
}) => {

  return (
    <View style={styles.inputContainer}>

      <View style={styles.inputIcon}>
        <Icon
          name={icon}
          size={s(22)}
          color={PURPLE}
        />
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9992AB"
        secureTextEntry={secureTextEntry && !showPassword}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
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
            size={s(21)}
            color={PURPLE}
          />
        </TouchableOpacity>
      )}

    </View>
  );
};


/* ============================================================
   MAIN SCREEN
============================================================ */

export default function LoginScreen({ navigation }) {

  const { t } = useTranslation();
  const { showAlert } = useAlert();

  const shake = useRef(
    new Animated.Value(0)
  ).current;

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [showPass, setShowPass] = useState(false);

  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);


  /* ==========================================================
     SHAKE
  ========================================================== */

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


  /* ==========================================================
     LOGIN
  ========================================================== */

  const handleLogin = async () => {

    const email = form.email.trim();

    if (!email) {
      showAlert({
        title: t('login.validation.emailRequiredTitle'),
        message: t('login.validation.emailRequiredMessage'),
        type: 'error',
      });

      triggerShake();
      return;
    }

    if (!form.password) {
      showAlert({
        title: t('login.validation.emailRequiredTitle'),
        message: t('login.validation.passwordRequiredMessage'),
        type: 'error',
      });

      triggerShake();
      return;
    }

    const emailRegex =
      /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(email)) {

      showAlert({
        title: t('login.validation.emailRequiredTitle'),
        message: t('login.validation.invalidEmailMessage'),
        type: 'error',
      });

      triggerShake();
      return;
    }


    setLoading(true);

    try {

      const res = await axios.post(
        `${API_URL}/api/mobile/auth_mobile/login`,
        {
          email: email.toLowerCase(),
          password: form.password,
        }
      );


      if (res.data.token) {

        await AsyncStorage.setItem(
          'token',
          res.data.token
        );

      }


      showAlert({
        title: t('login.welcomeBackAlertTitle'),
        message: res.data.message,
        type: 'success',

        onConfirm: () =>
          navigation.navigate('HomeTabs'),
      });


    } catch (e) {

      console.log(
        'Detailed Login Error:',
        JSON.stringify(e, null, 2)
      );

      const msg =
        e.response?.data?.message ||
        e.message ||
        t('common.networkError');


      showAlert({
        title: t('login.loginFailedTitle'),
        message: msg,
        type: 'error',
      });

    } finally {

      setLoading(false);

    }
  };


  /* ==========================================================
     GOOGLE
  ========================================================== */

  const handleGoogleLogin = () => {

    // Connect your existing Google OAuth flow here.

    console.log('Google login pressed');

  };


  /* ==========================================================
     MICROSOFT
  ========================================================== */

  const handleMicrosoftLogin = () => {

    // Connect your Microsoft OAuth flow here.

    console.log('Microsoft login pressed');

  };


  /* ==========================================================
     RENDER
  ========================================================== */

  return (

    <View style={styles.root}>

      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />


      <ImageBackground
        source={BACKGROUND_IMAGE }
        style={styles.background}
        resizeMode="cover"
      >

        {/* ==================================================
            SOFT OVERLAY
        ================================================== */}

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
                {t('login.welcomeBack')}
              </Text>

              <Text style={styles.topWelcomeSub}>
                {t('login.loginToContinue')}
              </Text>

            </View>


            {/* ==================================================
                BRANDING
            ================================================== */}

            <View style={styles.brandSection}>

              <View style={styles.logoGlow}>

                <Image
                  source={LOGO_IMAGE }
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
                LOGIN CARD
            ================================================== */}

            <Animated.View
              style={[
                styles.loginCard,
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
                  EMAIL
              ================================================== */}

              <LoginInput
                icon="person-outline"
                placeholder={t('login.emailPlaceholder')}
                value={form.email}
                onChangeText={value =>
                  setForm(prev => ({
                    ...prev,
                    email: value,
                  }))
                }
              />


              {/* ==================================================
                  PASSWORD
              ================================================== */}

              <LoginInput
                icon="lock-closed-outline"
                placeholder={t('login.passwordPlaceholder')}
                value={form.password}
                onChangeText={value =>
                  setForm(prev => ({
                    ...prev,
                    password: value,
                  }))
                }
                secureTextEntry
                showPassword={showPass}
                onTogglePassword={() =>
                  setShowPass(prev => !prev)
                }
              />


              {/* ==================================================
                  REMEMBER / FORGOT
              ================================================== */}

              <View style={styles.optionsRow}>

                <TouchableOpacity
                  style={styles.rememberRow}
                  onPress={() =>
                    setRememberMe(prev => !prev)
                  }
                >

                  <View
                    style={[
                      styles.checkbox,
                      rememberMe &&
                        styles.checkboxActive,
                    ]}
                  >

                    {rememberMe && (
                      <Icon
                        name="checkmark"
                        size={s(15)}
                        color={WHITE}
                      />
                    )}

                  </View>

                  <Text style={styles.rememberText}>
                    {t('login.rememberMe')}
                  </Text>

                </TouchableOpacity>


                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate(
                      'ForgotPassword'
                    )
                  }
                >

                  <Text style={styles.forgotText}>
                    {t('login.forgotPassword')}
                  </Text>

                </TouchableOpacity>

              </View>


              {/* ==================================================
                  LOGIN BUTTON
              ================================================== */}

              <TouchableOpacity
                style={[
                  styles.loginButton,
                  loading &&
                    styles.loginButtonDisabled,
                ]}
                onPress={handleLogin}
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
                    <Text style={styles.loginButtonText}>
                      {t('login.logIn')}
                    </Text>

                    <View style={styles.loginArrow}>

                      <Icon
                        name="arrow-forward"
                        size={s(22)}
                        color={WHITE}
                      />

                    </View>
                  </>

                )}

              </TouchableOpacity>


              {/* ==================================================
                  OR
              ================================================== */}

              <View style={styles.orRow}>

                <View style={styles.orLine} />

                <Text style={styles.orText}>
                  {t('login.or')}
                </Text>

                <View style={styles.orLine} />

              </View>




              {/* ==================================================
                  SIGN UP
              ================================================== */}

              <View style={styles.signupRow}>

                <Text style={styles.signupText}>
                  {t('login.noAccount')}
                </Text>


                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('SignUp')
                  }
                  style={styles.signupButton}
                >

                  <Text style={styles.signupLink}>
                    {t('login.signUp')}
                  </Text>

                  <Icon
                    name="arrow-forward"
                    size={s(16)}
                    color={PURPLE}
                  />

                </TouchableOpacity>

              </View>


            </Animated.View>


            {/* Bottom spacing for the background artwork */}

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
    backgroundColor: '#EDE9FE',
  },


  /* ==========================================================
     BACKGROUND
  ========================================================== */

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

    paddingTop: s(20),

    paddingRight: s(5),

    marginBottom: s(25),
  },

  topWelcomeTitle: {
    color: PURPLE_DEEP,

    fontSize: fs(17, 15),

    fontWeight: '900',

    letterSpacing: -0.2,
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

    marginBottom: s(25),
  },

  logoGlow: {
    width: s(116),
    height: s(116),

    borderRadius: s(27),

    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GOLD,

    shadowOffset: {
      width: 0,
      height: s(7),
    },

    shadowOpacity: 0.30,

    shadowRadius: s(15),

    elevation: 10,
  },

  logo: {
    width: s(103),
    height: s(103),

    borderRadius: s(24),
  },

  brandTitle: {
    color: PURPLE_DARK,

    fontSize: fs(37, 30),

    fontWeight: '900',

    letterSpacing: 1.5,

    marginTop: s(10),
  },

  cargoRow: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    marginTop: s(1),
  },

  goldLine: {
    width: s(27),
    height: s(2),

    backgroundColor: GOLD,

    marginHorizontal: s(8),

    borderRadius: 2,
  },

  cargoText: {
    color: '#D89F00',

    fontSize: fs(27, 22),

    fontWeight: '900',

    letterSpacing: 1,
  },

  tagline: {
    color: PURPLE_DARK,

    fontSize: fs(11, 9),

    fontWeight: '700',

    letterSpacing: 2.8,

    marginTop: s(10),
  },


  /* ==========================================================
     LOGIN CARD
  ========================================================== */

  loginCard: {
    width: '100%',

    backgroundColor:
      'rgba(255,255,255,0.84)',

    borderRadius: s(30),

    borderWidth: 1,

    borderColor:
      'rgba(255,255,255,0.90)',

    paddingHorizontal: s(24),

    paddingTop: s(27),

    paddingBottom: s(27),

    shadowColor: PURPLE,

    shadowOffset: {
      width: 0,
      height: s(8),
    },

    shadowOpacity: 0.14,

    shadowRadius: s(22),

    elevation: 8,
  },


  /* ==========================================================
     LOGIN HEADER
  ========================================================== */

  loginTitle: {
    color: '#24104D',

    fontSize: fs(28, 24),

    fontWeight: '900',

    letterSpacing: -0.6,
  },

  loginDescription: {
    color: '#817A91',

    fontSize: fs(14, 12),

    lineHeight: s(20),

    fontWeight: '500',

    marginTop: s(6),

    marginBottom: s(20),
  },


  /* ==========================================================
     INPUTS
  ========================================================== */

  inputContainer: {
    height: s(58),

    width: '100%',

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: INPUT_BG,

    borderRadius: s(16),

    marginBottom: s(12),

    paddingHorizontal: s(15),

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

  passwordToggle: {
    width: s(32),

    height: '100%',

    alignItems: 'center',

    justifyContent: 'center',
  },


  /* ==========================================================
     REMEMBER / FORGOT
  ========================================================== */

  optionsRow: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginTop: s(1),

    marginBottom: s(17),
  },

  rememberRow: {
    flexDirection: 'row',

    alignItems: 'center',
  },

  checkbox: {
    width: s(25),

    height: s(25),

    borderRadius: s(5),

    borderWidth: 1.5,

    borderColor: PURPLE,

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: s(8),
  },

  checkboxActive: {
    backgroundColor: PURPLE,

    borderColor: PURPLE,
  },

  rememberText: {
    color: '#5D5270',

    fontSize: fs(12, 10),

    fontWeight: '600',
  },

  forgotText: {
    color: PURPLE,

    fontSize: fs(12, 10),

    fontWeight: '800',
  },


  /* ==========================================================
     LOGIN BUTTON
  ========================================================== */

  loginButton: {
    height: s(58),

    borderRadius: s(30),

    backgroundColor: PURPLE,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    shadowColor: PURPLE,

    shadowOffset: {
      width: 0,
      height: s(7),
    },

    shadowOpacity: 0.38,

    shadowRadius: s(13),

    elevation: 8,
  },

  loginButtonDisabled: {
    opacity: 0.72,
  },

  loginButtonText: {
    color: WHITE,

    fontSize: fs(17, 14),

    fontWeight: '900',

    letterSpacing: 0.2,
  },

  loginArrow: {
    width: s(35),

    height: s(35),

    alignItems: 'center',

    justifyContent: 'center',

    marginLeft: s(16),
  },


  /* ==========================================================
     OR
  ========================================================== */

  orRow: {
    flexDirection: 'row',

    alignItems: 'center',

    marginVertical: s(19),
  },

  orLine: {
    flex: 1,

    height: 1,

    backgroundColor:
      'rgba(100,33,181,0.35)',
  },

  orText: {
    color: '#766D84',

    fontSize: fs(11, 9),

    fontWeight: '700',

    marginHorizontal: s(12),
  },


  /* ==========================================================
     SOCIAL
  ========================================================== */

  socialRow: {
    flexDirection: 'row',

    gap: s(10),
  },

  socialButton: {
    flex: 1,

    minHeight: s(70),

    borderRadius: s(16),

    backgroundColor: WHITE,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: s(12),

    shadowColor: '#000',

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.07,

    shadowRadius: 8,

    elevation: 3,
  },

  socialSmall: {
    color: '#827A8D',

    fontSize: fs(9, 8),

    fontWeight: '500',
  },

  socialName: {
    color: '#211344',

    fontSize: fs(13, 11),

    fontWeight: '900',

    marginTop: s(2),
  },


  /* ==========================================================
     GOOGLE
  ========================================================== */

  googleIcon: {
    width: s(34),

    height: s(34),

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: s(8),
  },

  googleG: {
    fontSize: fs(25, 21),

    fontWeight: '900',

    color: '#4285F4',
  },


  /* ==========================================================
     MICROSOFT
  ========================================================== */

  microsoftIcon: {
    width: s(30),

    height: s(30),

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: s(2),

    marginRight: s(8),
  },

  msSquare1: {
    width: s(13),
    height: s(13),

    backgroundColor: '#F35325',
  },

  msSquare2: {
    width: s(13),
    height: s(13),

    backgroundColor: '#81BC06',
  },

  msSquare3: {
    width: s(13),
    height: s(13),

    backgroundColor: '#05A6F0',
  },

  msSquare4: {
    width: s(13),
    height: s(13),

    backgroundColor: '#FFBA08',
  },


  /* ==========================================================
     SIGN UP
  ========================================================== */

  signupRow: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    marginTop: s(22),
  },

  signupText: {
    color: '#675E78',

    fontSize: fs(11, 9),

    fontWeight: '500',
  },

  signupButton: {
    flexDirection: 'row',

    alignItems: 'center',

    marginLeft: s(5),
  },

  signupLink: {
    color: PURPLE,

    fontSize: fs(12, 10),

    fontWeight: '900',

    marginRight: s(4),
  },


  /* ==========================================================
     BOTTOM
  ========================================================== */

  bottomSpacer: {
    height: s(35),
  },

});