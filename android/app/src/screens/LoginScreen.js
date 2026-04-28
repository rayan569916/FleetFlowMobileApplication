import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SPACING, SHADOW } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

const { width, height } = Dimensions.get('window');

// ─── Theme ────────────────────────────────────────────────────────────────────
const PURPLE = '#6C3483';
const PURPLE_DARK = '#4C1D95';
const PURPLE_LIGHT = '#EDE9FE';
const YELLOW = '#F59E0B';
const YELLOW_LIGHT = '#FFFBEB';
const WHITE = '#FFFFFF';
const SLATE = '#1E293B';
const MUTED = '#94A3B8';
const BORDER = '#E2E8F0';
const BG = '#F8FAFC';

// ─── Floating Label Input ─────────────────────────────────────────────────────
const FloatingInput = ({
  icon, label, value, onChange, onBlur,
  touched, error, keyboardType = 'default',
  autoCapitalize = 'none', secure, showSecure, onToggleSecure,
}) => {
  const borderAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const [focused, setFocused] = useState(false);

  const hasError = touched && error;
  const isValid = touched && !error && value.length > 0;

  useEffect(() => {
    if (value && !focused) {
      Animated.timing(floatAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();
    }
  }, [value]);

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();
    Animated.timing(floatAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();
    if (!value) Animated.timing(floatAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();
    onBlur && onBlur();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [hasError ? '#EF4444' : isValid ? '#10B981' : BORDER, PURPLE],
  });

  const labelTop    = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 5] });
  const labelSize   = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 10] });
  const labelColor  = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [MUTED, PURPLE] });

  return (
    <View style={fi.group}>
      <Animated.View style={[
        fi.wrapper,
        { borderColor },
        hasError && fi.wrapperError,
        isValid && !focused && fi.wrapperValid,
      ]}>
        <View style={[fi.bar, {
          backgroundColor: hasError ? '#EF4444' : isValid ? '#10B981' : focused ? PURPLE : 'transparent',
        }]} />
        <View style={fi.iconBox}>
          <Icon name={icon} size={19}
            color={hasError ? '#EF4444' : isValid ? '#10B981' : focused ? PURPLE : MUTED}
          />
        </View>
        <View style={fi.inputWrap}>
          <Animated.Text style={[fi.label, { top: labelTop, fontSize: labelSize, color: hasError ? '#EF4444' : labelColor }]}>
            {label}
          </Animated.Text>
          <TextInput
            style={[fi.input, (focused || value) && fi.inputLifted]}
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
          <TouchableOpacity onPress={onToggleSecure} style={fi.eyeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Icon name={showSecure ? 'eye-off-outline' : 'eye-outline'} size={18} color={MUTED} />
          </TouchableOpacity>
        )}
        {isValid && !secure && (
          <View style={fi.check}>
            <Icon name="checkmark" size={11} color={WHITE} />
          </View>
        )}
      </Animated.View>
      {hasError && (
        <View style={fi.errRow}>
          <Icon name="alert-circle" size={12} color="#EF4444" />
          <Text style={fi.errText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const fi = StyleSheet.create({
  group: { marginBottom: 16 },
  wrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: WHITE, borderRadius: 16, height: 60,
    borderWidth: 1.5, borderColor: BORDER, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  wrapperError: { borderColor: '#EF4444', backgroundColor: '#FFF8F8' },
  wrapperValid: { borderColor: '#10B981' },
  bar: { width: 4, height: '100%', borderTopLeftRadius: 14, borderBottomLeftRadius: 14 },
  iconBox: { paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' },
  inputWrap: { flex: 1, height: '100%', justifyContent: 'center' },
  label: { position: 'absolute', left: 0, fontWeight: '700', letterSpacing: 0.4 },
  input: { flex: 1, color: SLATE, fontSize: 15, paddingVertical: 0, paddingTop: 16, paddingLeft: 0 },
  inputLifted: { opacity: 1 },
  eyeBtn: { paddingHorizontal: 16 },
  check: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  errRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5, marginLeft: 4 },
  errText: { fontSize: 11, color: '#EF4444', marginLeft: 4, fontWeight: '500' },
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function LoginScreen({ navigation }) {
  const { showAlert } = useAlert();
  const shake = useRef(new Animated.Value(0)).current;

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = (field, value) => {
    const errs = { ...errors };
    if (field === 'email') {
      errs.email = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(value.trim()) ? '' : 'Enter a valid email';
    }
    if (field === 'password') {
      errs.password = value.length < 1 ? 'Password is required' : '';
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

  const handleLogin = async () => {
    setTouched({ email: true, password: true });
    const re = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
    const errs = {
      email: !re.test(form.email.trim()) ? 'Enter a valid email' : '',
      password: form.password.length < 1 ? 'Password is required' : '',
    };
    setErrors(errs);
    if (Object.values(errs).some(e => e)) { triggerShake(); return; }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/mobile/auth_mobile/login`, {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      if (res.data.token) await AsyncStorage.setItem('token', res.data.token);
      showAlert({ title: 'Welcome back!', message: res.data.message, type: 'success', onConfirm: () => navigation.navigate('HomeTabs') });
    } catch (e) {
      console.log('Detailed Login Error:', JSON.stringify(e, null, 2));
      console.log('Error Message:', e.message);
      console.log('Error Config URL:', e.config?.url);
      
      const msg = e.response?.data?.message || e.message || 'Network error, please try again';
      showAlert({ title: 'Login Failed', message: `[${e.code || 'ERR'}] ${msg}`, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* ── Hero Header ── */}
          <View style={s.hero}>
            {/* Decorative orbs */}
            <View style={s.orb1} />
            <View style={s.orb2} />
            <View style={s.orb3} />
            <View style={s.orbAccent} />

            {/* Badge */}
            <View style={s.badge}>
              <Icon name="cube-outline" size={13} color={YELLOW} />
              <Text style={s.badgeText}>CargoApp</Text>
            </View>

            {/* Icon */}
            <View style={s.heroIcon}>
              <Icon name="log-in-outline" size={30} color={WHITE} />
            </View>
            <Text style={s.heroTitle}>Welcome Back</Text>
            <Text style={s.heroSub}>Sign in to your account</Text>

            {/* Chips */}
            <View style={s.chips}>
              {[['shield-checkmark-outline', 'Secure'], ['flash-outline', 'Fast'], ['globe-outline', 'Global']].map(([ic, tx], i) => (
                <View key={i} style={s.chip}>
                  <Icon name={ic} size={12} color={YELLOW} />
                  <Text style={s.chipText}>{tx}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Form Card ── */}
          <View style={s.card}>
            <View style={s.sectionRow}>
              <View style={s.sectionDot}><Icon name="lock-closed" size={11} color={WHITE} /></View>
              <Text style={s.sectionLabel}>LOGIN CREDENTIALS</Text>
            </View>

            <FloatingInput
              icon="mail-outline" label="Email Address"
              value={form.email} onChange={v => handleChange('email', v)}
              onBlur={() => handleBlur('email')}
              touched={touched.email} error={errors.email}
              keyboardType="email-address"
            />
            <FloatingInput
              icon="lock-closed-outline" label="Password"
              value={form.password} onChange={v => handleChange('password', v)}
              onBlur={() => handleBlur('password')}
              touched={touched.password} error={errors.password}
              secure showSecure={showPass} onToggleSecure={() => setShowPass(v => !v)}
            />

            <TouchableOpacity style={s.forgotBtn} onPress={() => navigation.navigate('ForgotPassword')}>
              <Text style={s.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Animated.View style={{ transform: [{ translateX: shake }] }}>
              <TouchableOpacity style={[s.submitBtn, loading && { opacity: 0.75 }]} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
                {loading
                  ? <ActivityIndicator color={WHITE} size="small" />
                  : <>
                      <Icon name="log-in-outline" size={19} color={WHITE} style={{ marginRight: 10 }} />
                      <Text style={s.submitText}>Secure Sign In</Text>
                    </>
                }
              </TouchableOpacity>
            </Animated.View>

            <View style={s.divider}><View style={s.divLine} /><Text style={s.divText}>or</Text><View style={s.divLine} /></View>

            <View style={s.bottomRow}>
              <Text style={s.bottomNote}>Don't have an account?  </Text>
              <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                <Text style={s.bottomLink}>Create Account →</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: PURPLE },
  scroll: { flexGrow: 1 },

  // Hero
  hero: {
    paddingTop: 54,
    paddingBottom: 44,
    paddingHorizontal: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  orb1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.07)', top: -70, right: -50 },
  orb2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(245,158,11,0.14)', bottom: 0, left: -40 },
  orb3: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.05)', top: 80, right: 60 },
  orbAccent: { position: 'absolute', width: 16, height: 16, borderRadius: 8, backgroundColor: YELLOW, opacity: 0.6, top: 120, left: 30 },

  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6, marginBottom: 28 },
  badgeText: { color: WHITE, fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },

  heroIcon: { width: 68, height: 68, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  heroTitle: { fontSize: 32, fontWeight: '900', color: WHITE, letterSpacing: -0.5 },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 6, fontWeight: '500', marginBottom: 20 },

  chips: { flexDirection: 'row', gap: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, gap: 5 },
  chipText: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '700' },

  // Card
  card: {
    flex: 1,
    backgroundColor: BG,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 14,
  },

  sectionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  sectionDot: { width: 24, height: 24, borderRadius: 8, backgroundColor: PURPLE, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: SLATE, letterSpacing: 1.2 },

  forgotBtn: { alignSelf: 'flex-end', marginBottom: 22, marginTop: -4 },
  forgotText: { color: PURPLE, fontWeight: '700', fontSize: 13 },

  submitBtn: {
    backgroundColor: PURPLE,
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  submitText: { color: WHITE, fontSize: 16, fontWeight: '800', letterSpacing: 0.4 },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  divLine: { flex: 1, height: 1, backgroundColor: BORDER },
  divText: { color: MUTED, fontSize: 12, fontWeight: '600', marginHorizontal: 12 },

  bottomRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  bottomNote: { color: MUTED, fontSize: 13, fontWeight: '500' },
  bottomLink: { color: PURPLE, fontWeight: '800', fontSize: 13 },
});
