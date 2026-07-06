// screens/SignupScreen.js
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Animated,
  ActivityIndicator,
  Dimensions,
  Modal,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { API_URL } from '@env';
import { useAlert } from '../context/AlertContext';

const { width } = Dimensions.get('window');

// ─── Validators ────────────────────────────────────────────────────────────────

const validateEmail = email => {
  const re = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  return re.test(email.trim());
};

const validatePhone = phone => {
  const re = /^\+?[\d\s\-]{7,15}$/;
  return re.test(phone.trim());
};

const getPasswordStrength = password => {
  if (!password) return { score: 0, label: '', color: 'transparent' };
  let score = 0;
  if (password.length >= 8)               score++;
  if (password.length >= 12)              score++;
  if (/[A-Z]/.test(password))            score++;
  if (/[0-9]/.test(password))            score++;
  if (/[^A-Za-z0-9]/.test(password))     score++;

  if (score <= 1) return { score, label: 'Too weak',   color: '#EF4444' };
  if (score === 2) return { score, label: 'Weak',       color: '#F97316' };
  if (score === 3) return { score, label: 'Fair',       color: '#F59E0B' };
  if (score === 4) return { score, label: 'Strong',     color: '#84CC16' };
  return               { score, label: 'Very strong',  color: '#10B981' };
};

const isStrongPassword = p => getPasswordStrength(p).score >= 3;

// ─── Floating Label Input ──────────────────────────────────────────────────────

const FloatingInput = ({
  icon, label, value, onChange, onBlur,
  touched, error, keyboardType = 'default',
  autoCapitalize = 'none', secure, showSecure, onToggleSecure,
}) => {
  const borderAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const [focused, setFocused] = useState(false);

  const hasError = touched && error;
  const isValid  = touched && !error && value.length > 0;

  useEffect(() => {
    // If value is injected from outside (e.g. route.params or initial state), ensure label floats
    if (value && !focused) {
      Animated.timing(floatAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
    }
  }, [value, focused, floatAnim]);

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();
    Animated.timing(floatAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();
    if (!value) {
      Animated.timing(floatAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    }
    onBlur && onBlur();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      hasError ? '#EF4444' : isValid ? '#10B981' : '#E2E8F0',
      COLORS.primary,
    ],
  });

  const labelTop = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 6],
  });

  const labelFontSize = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 10],
  });

  const labelColor = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.textMuted, COLORS.primary],
  });

  return (
    <View style={iStyles.group}>
      <Animated.View style={[iStyles.wrapper, { borderColor }, hasError && iStyles.wrapperError, isValid && !focused && iStyles.wrapperValid]}>
        <View style={[
          iStyles.accentBar,
          { backgroundColor: hasError ? '#EF4444' : isValid ? '#10B981' : focused ? COLORS.primary : 'transparent' },
        ]} />
        <View style={iStyles.iconBox}>
          <Icon
            name={icon}
            size={20}
            color={hasError ? '#EF4444' : isValid ? '#10B981' : focused ? COLORS.primary : COLORS.textMuted}
          />
        </View>

        <View style={iStyles.inputContainer}>
          <Animated.Text style={[iStyles.floatingLabel, { top: labelTop, fontSize: labelFontSize, color: hasError ? '#EF4444' : labelColor }]}>
            {label}
          </Animated.Text>
          <TextInput
            style={[iStyles.input, (focused || value) && iStyles.inputActive ]}
            value={value}
            onChangeText={onChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            secureTextEntry={secure && !showSecure}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            autoCorrect={false}
          />
        </View>

        {secure && (
          <TouchableOpacity onPress={onToggleSecure} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={iStyles.eyeBtn}>
            <Icon name={showSecure ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
        {isValid && !secure && (
          <View style={iStyles.checkBadge}>
            <Icon name="checkmark" size={12} color={COLORS.white} />
          </View>
        )}
      </Animated.View>
      {hasError && (
        <View style={iStyles.errorRow}>
          <Icon name="alert-circle" size={13} color="#EF4444" />
          <Text style={iStyles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const iStyles = StyleSheet.create({
  group:   { marginBottom: 16 },
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    height: 60,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOW.soft,
  },
  wrapperError: { borderColor: '#EF4444', backgroundColor: '#FFF8F8' },
  wrapperValid: { borderColor: '#10B981' },
  accentBar:    { width: 4, height: '100%', borderTopLeftRadius: 14, borderBottomLeftRadius: 14 },
  iconBox:      { paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' },
  inputContainer: { flex: 1, height: '100%', justifyContent: 'center' },
  floatingLabel: { position: 'absolute', left: 0, fontWeight: '700', letterSpacing: 0.5 },
  input:        { flex: 1, color: COLORS.text, fontSize: 15, paddingVertical: 0, paddingTop: 16, paddingLeft: 0 },
  inputActive:  { opacity: 1 },
  eyeBtn:       { paddingHorizontal: 16 },
  checkBadge:   { width: 22, height: 22, borderRadius: 11, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  errorRow:     { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginLeft: 4 },
  errorText:    { fontSize: 12, color: '#EF4444', marginLeft: 4, flex: 1, fontWeight: '500' },
});

// ─── Main Component ────────────────────────────────────────────────────────────

export default function SignupScreen({ navigation, route }) {
  const { showAlert } = useAlert();

  const [form, setForm] = useState({
    name:            route.params?.name            || '',
    email:           route.params?.email           || '',
    phone:           route.params?.phone           || '',
    password:        route.params?.password        || '',
    confirmPassword: route.params?.confirmPassword || '',
  });
  const [location,    setLocation]    = useState(route.params?.selectedLocation || null);
  const [errors,      setErrors]      = useState({});
  const [touched,     setTouched]     = useState({});
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [termsVisible,  setTermsVisible]  = useState(false);
  const [termsContent,  setTermsContent]  = useState('terms'); // 'terms' | 'privacy'

  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!route.params) return;
    const p = route.params;
    setForm(f => ({
      ...f,
      name:            p.name            ?? f.name,
      email:           p.email           ?? f.email,
      phone:           p.phone           ?? f.phone,
      password:        p.password        ?? f.password,
      confirmPassword: p.confirmPassword ?? f.confirmPassword,
    }));
    if (p.selectedLocation) setLocation(p.selectedLocation);
  }, [route.params]);

  const validate = (field, value) => {
    const errs = { ...errors };
    switch (field) {
      case 'name':
        errs.name = value.trim().length < 2 ? 'At least 2 characters required.' : '';
        break;
      case 'email':
        errs.email = !validateEmail(value) ? 'Enter a valid email (e.g. you@gmail.com).' : '';
        break;
      case 'phone':
        errs.phone = !validatePhone(value) ? 'Enter a valid phone number (7–15 digits).' : '';
        break;
      case 'password':
        errs.password = !isStrongPassword(value)
          ? 'Use ≥8 chars, 1 uppercase, 1 number & 1 symbol.'
          : '';
        if (form.confirmPassword)
          errs.confirmPassword = value !== form.confirmPassword ? 'Passwords do not match.' : '';
        break;
      case 'confirmPassword':
        errs.confirmPassword = value !== form.password ? 'Passwords do not match.' : '';
        break;
      default: break;
    }
    setErrors(errs);
    return errs;
  };

  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    if (touched[field]) validate(field, value);
  };

  const handleBlur = field => {
    setTouched(t => ({ ...t, [field]: true }));
    validate(field, form[field]);
  };

  const triggerShake = () =>
    Animated.sequence([
      Animated.timing(shake, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 6, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();

  const getLocationLabel = () => {
    if (!location) return 'Tap to set your location on map';
    if (location.address) return location.address;
    if (location.latitude != null)
      return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
    return 'Location selected';
  };

  const handleSignup = async () => {
    setTouched({ name: true, email: true, phone: true, password: true, confirmPassword: true });
    const fe = {
      name:            form.name.trim().length < 2          ? 'At least 2 characters required.'                  : '',
      email:           !validateEmail(form.email)           ? 'Enter a valid email (e.g. you@gmail.com).'        : '',
      phone:           !validatePhone(form.phone)           ? 'Enter a valid phone number (7–15 digits).'        : '',
      password:        !isStrongPassword(form.password)     ? 'Use ≥8 chars, 1 uppercase, 1 number & 1 symbol.' : '',
      confirmPassword: form.password !== form.confirmPassword ? 'Passwords do not match.'                        : '',
    };
    setErrors(fe);
    const hasErrors = Object.values(fe).some(e => e !== '');
    if (hasErrors || !location) {
      triggerShake();
      if (!location)
        showAlert({ title: 'Location Required', message: 'Please pick your location on the map.', type: 'warning' });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/mobile/auth_mobile/register`, {
        name:     form.name.trim(),
        email:    form.email.trim().toLowerCase(),
        phone:    form.phone.trim(),
        password: form.password,
        lat:      location.latitude,
        lng:      location.longitude,
        address:  location.address,
        place_id: location.placeId,
      });
      if (response.data?.token) await AsyncStorage.setItem('token', response.data.token);
      showAlert({
        title:     'Welcome aboard! 🎉',
        message:   response.data.message || 'Your account has been created successfully.',
        type:      'success',
        onConfirm: () => navigation.navigate('HomeTabs'),
      });
    } catch (error) {
      const msg = error.response?.data?.message || 'Network error, please try again.';
      showAlert({ title: 'Registration Failed', message: msg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = getPasswordStrength(form.password);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* ── Decorative Header ── */}
          <View style={styles.header}>
            {/* Background blob decorations */}
            <View style={styles.blob1} />
            <View style={styles.blob2} />
            <View style={styles.blob3} />

            {/* Nav row */}
            <View style={styles.navRow}>
              <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <Icon name="chevron-back" size={20} color={COLORS.white} />
              </TouchableOpacity>
              <View style={styles.headerBadge}>
                <Icon name="cube-outline" size={14} color={COLORS.accent} />
                <Text style={styles.headerBadgeText}>CargoApp</Text>
              </View>
            </View>

            {/* Icon & Title */}
            <View style={styles.headerIcon}>
              <Icon name="person-add-outline" size={32} color={COLORS.white} />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join our global shipping network today</Text>

            {/* Stats strip */}
            <View style={styles.statsRow}>
              {[
                { icon: 'shield-checkmark-outline', text: 'Secure' },
                { icon: 'flash-outline', text: 'Instant' },
                { icon: 'globe-outline', text: 'Global' },
              ].map((s, i) => (
                <View key={i} style={styles.statItem}>
                  <Icon name={s.icon} size={14} color={COLORS.accent} />
                  <Text style={styles.statText}>{s.text}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Form Card ── */}
          <View style={styles.card}>

            {/* Section: Personal */}
            <View style={styles.sectionHead}>
              <View style={styles.sectionNumBg}>
                <Text style={styles.sectionNum}>1</Text>
              </View>
              <Text style={styles.sectionTitle}>Personal Details</Text>
            </View>

            <FloatingInput
              icon="person-outline" label="Full Name"
              field="name" value={form.name}
              onChange={v => handleChange('name', v)}
              onBlur={() => handleBlur('name')}
              touched={touched.name} error={errors.name}
              autoCapitalize="words"
            />
            <FloatingInput
              icon="mail-outline" label="Email Address"
              field="email" value={form.email}
              onChange={v => handleChange('email', v)}
              onBlur={() => handleBlur('email')}
              touched={touched.email} error={errors.email}
              keyboardType="email-address"
            />
            <FloatingInput
              icon="call-outline" label="Phone Number"
              field="phone" value={form.phone}
              onChange={v => handleChange('phone', v)}
              onBlur={() => handleBlur('phone')}
              touched={touched.phone} error={errors.phone}
              keyboardType="phone-pad"
            />

            {/* Section: Security */}
            <View style={[styles.sectionHead, { marginTop: 8 }]}>
              <View style={styles.sectionNumBg}>
                <Text style={styles.sectionNum}>2</Text>
              </View>
              <Text style={styles.sectionTitle}>Security</Text>
            </View>

            <FloatingInput
              icon="lock-closed-outline" label="Password"
              field="password" value={form.password}
              onChange={v => handleChange('password', v)}
              onBlur={() => handleBlur('password')}
              touched={touched.password} error={errors.password}
              secure showSecure={showPass}
              onToggleSecure={() => setShowPass(v => !v)}
            />

            {/* Strength meter */}
            {form.password.length > 0 && (
              <View style={styles.strengthWrap}>
                <View style={styles.strengthBars}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <View
                      key={i}
                      style={[
                        styles.strengthBar,
                        { backgroundColor: i <= pwStrength.score ? pwStrength.color : '#E2E8F0' },
                      ]}
                    />
                  ))}
                </View>
                <Text style={[styles.strengthLabel, { color: pwStrength.color }]}>
                  {pwStrength.label}
                </Text>
              </View>
            )}

            {/* Rules checklist */}
            {touched.password && errors.password && (
              <View style={styles.rulesCard}>
                {[
                  { ok: form.password.length >= 8,          label: 'At least 8 characters' },
                  { ok: /[A-Z]/.test(form.password),        label: 'One uppercase letter' },
                  { ok: /[0-9]/.test(form.password),        label: 'One number (0-9)' },
                  { ok: /[^A-Za-z0-9]/.test(form.password), label: 'One special character' },
                ].map((r, i) => (
                  <View key={i} style={styles.ruleRow}>
                    <View style={[styles.ruleDot, { backgroundColor: r.ok ? '#10B981' : '#E2E8F0' }]}>
                      {r.ok && <Icon name="checkmark" size={9} color={COLORS.white} />}
                    </View>
                    <Text style={[styles.ruleText, r.ok && styles.ruleTextOk]}>{r.label}</Text>
                  </View>
                ))}
              </View>
            )}

            <FloatingInput
              icon="lock-closed-outline" label="Confirm Password"
              field="confirmPassword" value={form.confirmPassword}
              onChange={v => handleChange('confirmPassword', v)}
              onBlur={() => handleBlur('confirmPassword')}
              touched={touched.confirmPassword} error={errors.confirmPassword}
              secure showSecure={showConfirm}
              onToggleSecure={() => setShowConfirm(v => !v)}
            />

            {/* Section: Location */}
            <View style={[styles.sectionHead, { marginTop: 8 }]}>
              <View style={styles.sectionNumBg}>
                <Text style={styles.sectionNum}>3</Text>
              </View>
              <Text style={styles.sectionTitle}>Your Location</Text>
            </View>

            <TouchableOpacity
              style={[styles.locationBtn, location && styles.locationBtnActive]}
              onPress={() => navigation.navigate('MapPicker', {
                name: form.name, email: form.email, phone: form.phone,
                password: form.password, confirmPassword: form.confirmPassword,
                existingLocation: location, returnTo: 'SignUp',
              })}
              activeOpacity={0.82}
            >
              <View style={[styles.locationIconCircle, location && styles.locationIconCircleActive]}>
                <Icon name="location" size={18} color={location ? COLORS.white : COLORS.primary} />
              </View>
              <View style={styles.locationTextCol}>
                <Text style={styles.locationHint}>{location ? 'Location set' : 'Required'}</Text>
                <Text style={[styles.locationAddr, !location && styles.locationAddrMuted]} numberOfLines={1}>
                  {getLocationLabel()}
                </Text>
              </View>
              <View style={[styles.locationArrow, location && styles.locationArrowActive]}>
                <Icon name={location ? 'checkmark' : 'map-outline'} size={16} color={location ? COLORS.white : COLORS.primary} />
              </View>
            </TouchableOpacity>

            {/* Submit */}
            <Animated.View style={[{ transform: [{ translateX: shake }] }, styles.submitWrap]}>
              <TouchableOpacity
                style={[styles.submitBtn, loading && { opacity: 0.75 }]}
                onPress={handleSignup}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <>
                    <Icon name="rocket-outline" size={20} color={COLORS.white} style={{ marginRight: 10 }} />
                    <Text style={styles.submitText}>Create My Account</Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>

            {/* Terms note */}
            <Text style={styles.termsNote}>
              By registering you agree to our{' '}
              <Text
                style={styles.termsLink}
                onPress={() => { setTermsContent('terms'); setTermsVisible(true); }}
              >
                Terms of Service
              </Text>
              {' & '}
              <Text
                style={styles.termsLink}
                onPress={() => { setTermsContent('privacy'); setTermsVisible(true); }}
              >
                Privacy Policy
              </Text>
            </Text>

            {/* ── Terms / Privacy Modal ── */}
            <Modal
              visible={termsVisible}
              animationType="slide"
              transparent
              onRequestClose={() => setTermsVisible(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalSheet}>
                  {/* Header */}
                  <View style={styles.modalHeader}>
                    <View style={styles.modalDragBar} />
                    <View style={styles.modalTitleRow}>
                      <Icon
                        name={termsContent === 'terms' ? 'document-text-outline' : 'shield-checkmark-outline'}
                        size={22}
                        color={COLORS.primary}
                      />
                      <Text style={styles.modalTitle}>
                        {termsContent === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
                      </Text>
                    </View>
                  </View>

                  {/* Body */}
                  <ScrollView
                    style={styles.modalBody}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 24 }}
                  >
                    {termsContent === 'terms' ? (
                      <>
                        <Text style={styles.modalSection}>1. Acceptance of Terms</Text>
                        <Text style={styles.modalText}>
                          By creating an account and using CargoApp, you agree to be bound by these Terms of Service.
                          If you do not agree, please do not use our services.
                        </Text>

                        <Text style={styles.modalSection}>2. Use of Service</Text>
                        <Text style={styles.modalText}>
                          CargoApp provides a platform for tracking and managing cargo shipments. You agree to use
                          this service only for lawful purposes and in accordance with these terms.
                        </Text>

                        <Text style={styles.modalSection}>3. Account Responsibility</Text>
                        <Text style={styles.modalText}>
                          You are responsible for maintaining the confidentiality of your account credentials and for
                          all activities that occur under your account.
                        </Text>

                        <Text style={styles.modalSection}>4. Prohibited Activities</Text>
                        <Text style={styles.modalText}>
                          You may not use CargoApp to ship prohibited or illegal goods, engage in fraud, or attempt
                          to gain unauthorized access to any part of our systems.
                        </Text>

                        <Text style={styles.modalSection}>5. Limitation of Liability</Text>
                        <Text style={styles.modalText}>
                          Captain Cargo shall not be liable for any indirect, incidental, or consequential damages
                          arising from your use of the service.
                        </Text>

                        <Text style={styles.modalSection}>6. Changes to Terms</Text>
                        <Text style={styles.modalText}>
                          We reserve the right to update these terms at any time. Continued use of the app after
                          changes constitutes acceptance of the new terms.
                        </Text>

                        <Text style={styles.modalSection}>7. Contact</Text>
                        <Text style={styles.modalText}>
                          For questions about these terms, contact us at{' '}
                          <Text
                            style={styles.modalLink}
                            onPress={() => Linking.openURL('mailto:info@captaintechnologies.info')}
                          >
                            info@captaintechnologies.info
                          </Text>
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.modalSection}>1. Information We Collect</Text>
                        <Text style={styles.modalText}>
                          We collect information you provide directly: name, email address, phone number, and
                          shipment-related data necessary to operate the service.
                        </Text>

                        <Text style={styles.modalSection}>2. How We Use Your Information</Text>
                        <Text style={styles.modalText}>
                          Your information is used to provide and improve our services, send important notifications
                          about your shipments, and maintain the security of your account.
                        </Text>

                        <Text style={styles.modalSection}>3. Data Sharing</Text>
                        <Text style={styles.modalText}>
                          We do not sell your personal information. We may share data with service providers who
                          assist us in operating our platform, under strict confidentiality agreements.
                        </Text>

                        <Text style={styles.modalSection}>4. Data Retention</Text>
                        <Text style={styles.modalText}>
                          We retain your data for as long as your account is active or as needed to provide
                          services. You may request deletion of your account and associated data at any time.
                        </Text>

                        <Text style={styles.modalSection}>5. Security</Text>
                        <Text style={styles.modalText}>
                          We implement industry-standard security measures to protect your personal information
                          from unauthorized access, disclosure, or loss.
                        </Text>

                        <Text style={styles.modalSection}>6. Contact</Text>
                        <Text style={styles.modalText}>
                          For privacy-related inquiries, contact us at{' '}
                          <Text
                            style={styles.modalLink}
                            onPress={() => Linking.openURL('mailto:info@captaintechnologies.info')}
                          >
                            info@captaintechnologies.info
                          </Text>
                        </Text>
                      </>
                    )}
                  </ScrollView>

                  {/* Footer */}
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setTermsVisible(false)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.modalCloseBtnText}>Got it</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            {/* Sign in */}
            <View style={styles.signinRow}>
              <Text style={styles.signinText}>Already have an account?  </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.signinLink}>Sign In →</Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  scroll: {
    flexGrow: 1,
  },

  // ── Header ──────────────────────────────────────────────────────────

  header: {
    paddingTop: 52,
    paddingBottom: 40,
    paddingHorizontal: SPACING.lg,
    overflow: 'hidden',
    position: 'relative',
  },

  // Decorative blobs
  blob1: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -70,
    right: -50,
  },
  blob2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(245,158,11,0.14)',
    bottom: 0,
    left: -40,
  },
  blob3: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: 80,
    right: 60,
  },

  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  headerBadgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },

  title: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.62)',
    marginTop: 6,
    fontWeight: '500',
  },

  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },
  statText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '700',
  },

  // ── Card ───────────────────────────────────────────────────────────

  card: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 14,
  },

  // ── Section Headers ────────────────────────────────────────────────

  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 4,
  },
  sectionNumBg: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  sectionNum: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '900',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // ── Strength Meter ──────────────────────────────────────────────────

  strengthWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -8,
    marginBottom: 10,
  },
  strengthBars: {
    flexDirection: 'row',
    flex: 1,
    gap: 4,
    marginRight: 10,
  },
  strengthBar: {
    flex: 1,
    height: 5,
    borderRadius: 3,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '800',
    minWidth: 72,
    textAlign: 'right',
  },

  // ── Rules Card ──────────────────────────────────────────────────────

  rulesCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginTop: -4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '46%',
  },
  ruleDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  ruleText:   { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },
  ruleTextOk: { color: '#10B981', fontWeight: '600' },

  // ── Location Card ───────────────────────────────────────────────────

  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 20,
    ...SHADOW.soft,
  },
  locationBtnActive: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  locationIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: 'rgba(108,52,131,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  locationIconCircleActive: {
    backgroundColor: '#10B981',
  },
  locationTextCol: { flex: 1 },
  locationHint: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  locationAddr: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
  },
  locationAddrMuted: {
    color: COLORS.textMuted,
    fontWeight: '400',
  },
  locationArrow: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(108,52,131,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationArrowActive: {
    backgroundColor: '#10B981',
  },

  // ── Submit ──────────────────────────────────────────────────────────

  submitWrap: {
    marginBottom: 14,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  submitText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.4,
  },

  // ── Footer ──────────────────────────────────────────────────────────

  termsNote: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 20,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  signinRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 4,
  },
  signinText: {
    color: COLORS.textLight,
    fontSize: 14,
  },
  signinLink: {
    color: COLORS.primary,
    fontWeight: '900',
    fontSize: 14,
  },

  // ── Modal Styles ────────────────────────────────────────────────────

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '80%',
    paddingHorizontal: SPACING.lg,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 20,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalDragBar: {
    width: 40,
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    marginBottom: 16,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalBody: {
    flex: 1,
  },
  modalSection: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 20,
    marginBottom: 8,
  },
  modalText: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 22,
  },
  modalLink: {
    color: COLORS.primary,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  modalCloseBtn: {
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  modalCloseBtnText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
  },
});
