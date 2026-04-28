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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import { API_URL } from '@env';
import { COLORS } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

const { width } = Dimensions.get('window');

// ─── Theme ────────────────────────────────────────────────────────────────────────
const PURPLE = '#6C3483';
const YELLOW = '#F59E0B';
const WHITE = '#FFFFFF';
const SLATE = '#1E293B';
const MUTED = '#94A3B8';
const BORDER = '#E2E8F0';
const BG = '#F8FAFC';

// ─── Password Validators ─────────────────────────────────────────────────────────
const getPasswordStrength = password => {
  if (!password) return { score: 0, label: '', color: 'transparent' };
  let score = 0;
  if (password.length >= 8)            score++;
  if (password.length >= 12)           score++;
  if (/[A-Z]/.test(password))         score++;
  if (/[0-9]/.test(password))         score++;
  if (/[^A-Za-z0-9]/.test(password))  score++;
  if (score <= 1) return { score, label: 'Too weak',    color: '#EF4444' };
  if (score === 2) return { score, label: 'Weak',        color: '#F97316' };
  if (score === 3) return { score, label: 'Fair',        color: '#F59E0B' };
  if (score === 4) return { score, label: 'Strong',      color: '#84CC16' };
  return              { score, label: 'Very strong',  color: '#10B981' };
};
const isStrongPassword = p => getPasswordStrength(p).score >= 3;

// ─── Step Indicator ──────────────────────────────────────────────────────────────
const StepIndicator = ({ step }) => (
  <View style={si.row}>
    {[1, 2].map(n => (
      <View key={n} style={si.item}>
        <View style={[si.dot, { backgroundColor: step >= n ? YELLOW : 'rgba(255,255,255,0.25)' }]}>
          {step > n
            ? <Icon name="checkmark" size={11} color={PURPLE} />
            : <Text style={[si.num, { color: step === n ? PURPLE : 'rgba(255,255,255,0.6)' }]}>{n}</Text>
          }
        </View>
        <Text style={[si.label, { color: step >= n ? YELLOW : 'rgba(255,255,255,0.45)' }]}>
          {n === 1 ? 'Request Token' : 'Set Password'}
        </Text>
        {n < 2 && <View style={[si.line, { backgroundColor: step > n ? YELLOW : 'rgba(255,255,255,0.2)' }]} />}
      </View>
    ))}
  </View>
);

const si = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', marginBottom: 24, gap: 0 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  num: { fontSize: 11, fontWeight: '800' },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  line: { width: 30, height: 2, marginHorizontal: 6, borderRadius: 1 },
});

// ─── Simple Input Field ───────────────────────────────────────────────────────────
const InputField = ({ icon, placeholder, value, onChangeText, keyboardType = 'default', autoCapitalize = 'none', secure, showSecure, onToggleSecure }) => (
  <View style={inf.wrapper}>
    <View style={inf.iconBox}>
      <Icon name={icon} size={18} color={MUTED} />
    </View>
    <TextInput
      style={inf.input}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={MUTED}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoCorrect={false}
      secureTextEntry={secure && !showSecure}
    />
    {secure && (
      <TouchableOpacity onPress={onToggleSecure} style={inf.eye} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Icon name={showSecure ? 'eye-off-outline' : 'eye-outline'} size={18} color={MUTED} />
      </TouchableOpacity>
    )}
  </View>
);

const inf = StyleSheet.create({
  wrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: WHITE, borderRadius: 14, height: 56,
    borderWidth: 1.5, borderColor: BORDER, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  iconBox: { paddingHorizontal: 14 },
  input: { flex: 1, color: SLATE, fontSize: 15 },
  eye: { paddingHorizontal: 14 },
});

// ─── Token Input ──────────────────────────────────────────────────────────────────
const TokenInput = ({ value, onChangeText }) => (
  <View style={ti.container}>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      style={ti.input}
      placeholder="Enter reset token"
      placeholderTextColor={MUTED}
      autoCapitalize="none"
      autoCorrect={false}
    />
    <View style={ti.badge}><Icon name="key-outline" size={15} color={PURPLE} /></View>
  </View>
);

const ti = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F5F0FF', borderRadius: 14, borderWidth: 2,
    borderColor: PURPLE, marginBottom: 16, overflow: 'hidden',
    height: 56,
    shadowColor: PURPLE, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 10, elevation: 4,
  },
  input: { flex: 1, color: PURPLE, fontSize: 18, fontWeight: '700', letterSpacing: 2, paddingHorizontal: 16 },
  badge: { width: 44, justifyContent: 'center', alignItems: 'center' },
});

// ─── Main Component ───────────────────────────────────────────────────────────────
export default function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const { showAlert } = useAlert();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const showRules = newPassword.length > 0 && !isStrongPassword(newPassword);
  const pwStrength = getPasswordStrength(newPassword);

  const handleRequestToken = async () => {
    if (!email) {
      showAlert({ title: 'Error', message: 'Email is required', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/mobile/auth_mobile/forgot-password`, { email });
      showAlert({ title: 'Token Sent ✓', message: 'Check your email for the 6-character reset token.', type: 'success' });
      setStep(2);
    } catch (e) {
      showAlert({ title: 'Error', message: e.response?.data?.message || 'Failed to send token', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!token || !newPassword || !confirmPassword) {
      showAlert({ title: 'Error', message: 'All fields are required', type: 'error' });
      return;
    }
    if (!isStrongPassword(newPassword)) {
      showAlert({ title: 'Weak Password', message: 'Use ≥8 chars, 1 uppercase, 1 number & 1 symbol.', type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert({ title: 'Error', message: 'Passwords do not match', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/mobile/auth_mobile/reset-password`, { email, token, new_password: newPassword });
      showAlert({ title: 'Success!', message: 'Password reset successfully', type: 'success', onConfirm: () => navigation.navigate('Login') });
    } catch (e) {
      showAlert({ title: 'Error', message: e.response?.data?.message || 'Failed to reset password', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* ── Hero ── */}
          <View style={s.hero}>
            <View style={s.orb1} /><View style={s.orb2} /><View style={s.orb3} />

            {/* Nav */}
            <View style={s.navRow}>
              <TouchableOpacity onPress={() => step === 2 ? setStep(1) : navigation.goBack()} style={s.backBtn}>
                <Icon name="arrow-back" size={18} color={WHITE} />
              </TouchableOpacity>
              <View style={s.badge}>
                <Icon name="cube-outline" size={12} color={YELLOW} />
                <Text style={s.badgeText}>CargoApp</Text>
              </View>
            </View>

            {/* Icon */}
            <View style={s.heroIcon}>
              <Icon name="lock-open-outline" size={28} color={WHITE} />
            </View>
            <Text style={s.heroTitle}>Reset Password</Text>
            <Text style={s.heroSub}>
              {step === 1 ? 'Enter your email to receive a reset token' : `Token sent to ${email}`}
            </Text>

            <StepIndicator step={step} />
          </View>

          {/* ── Form Card ── */}
          <View style={s.card}>
            {step === 1 ? (
              <>
                <View style={s.sectionRow}>
                  <View style={s.sectionDot}><Icon name="mail" size={11} color={WHITE} /></View>
                  <Text style={s.sectionLabel}>ACCOUNT EMAIL</Text>
                </View>

                <InputField
                  icon="mail-outline" placeholder="Your account email"
                  value={email} onChangeText={setEmail}
                  keyboardType="email-address"
                />

                <View style={s.infoBox}>
                  <Icon name="information-circle-outline" size={16} color={PURPLE} />
                  <Text style={s.infoText}>We'll send a 6-character token to your email. It expires in 15 minutes.</Text>
                </View>

                <TouchableOpacity style={[s.submitBtn, loading && { opacity: 0.75 }]} onPress={handleRequestToken} disabled={loading} activeOpacity={0.85}>
                  {loading
                    ? <ActivityIndicator color={WHITE} size="small" />
                    : <><Icon name="send-outline" size={18} color={WHITE} style={{ marginRight: 10 }} /><Text style={s.submitText}>Send Reset Token</Text></>
                  }
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={s.sectionRow}>
                  <View style={s.sectionDot}><Icon name="key" size={11} color={WHITE} /></View>
                  <Text style={s.sectionLabel}>ENTER TOKEN & NEW PASSWORD</Text>
                </View>

                <Text style={s.fieldLabel}>Reset Token</Text>
                <TokenInput value={token} onChangeText={setToken} />

                <Text style={s.fieldLabel}>New Password</Text>
                <InputField
                  icon="lock-closed-outline" placeholder="New password"
                  value={newPassword} onChangeText={setNewPassword}
                  secure showSecure={showPass} onToggleSecure={() => setShowPass(v => !v)}
                />

                {/* Strength Meter */}
                {newPassword.length > 0 && (
                  <View style={s.strengthWrap}>
                    <View style={s.strengthBars}>
                      {[1, 2, 3, 4, 5].map(i => (
                        <View key={i} style={[s.strengthBar, { backgroundColor: i <= pwStrength.score ? pwStrength.color : BORDER }]} />
                      ))}
                    </View>
                    <Text style={[s.strengthLabel, { color: pwStrength.color }]}>{pwStrength.label}</Text>
                  </View>
                )}

                {/* Rules */}
                {showRules && (
                  <View style={s.rulesCard}>
                    {[
                      { ok: newPassword.length >= 8, label: 'At least 8 characters' },
                      { ok: /[A-Z]/.test(newPassword), label: 'One uppercase letter' },
                      { ok: /[0-9]/.test(newPassword), label: 'One number (0-9)' },
                      { ok: /[^A-Za-z0-9]/.test(newPassword), label: 'One special character' },
                    ].map((r, i) => (
                      <View key={i} style={s.ruleRow}>
                        <View style={[s.ruleDot, { backgroundColor: r.ok ? '#10B981' : BORDER }]}>
                          {r.ok && <Icon name="checkmark" size={9} color={WHITE} />}
                        </View>
                        <Text style={[s.ruleText, r.ok && s.ruleTextOk]}>{r.label}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <Text style={s.fieldLabel}>Confirm Password</Text>
                <InputField
                  icon="lock-closed-outline" placeholder="Confirm new password"
                  value={confirmPassword} onChangeText={setConfirmPassword}
                  secure showSecure={showConfirm} onToggleSecure={() => setShowConfirm(v => !v)}
                />

                <TouchableOpacity style={[s.submitBtn, loading && { opacity: 0.75 }]} onPress={handleResetPassword} disabled={loading} activeOpacity={0.85}>
                  {loading
                    ? <ActivityIndicator color={WHITE} size="small" />
                    : <><Icon name="checkmark-circle-outline" size={18} color={WHITE} style={{ marginRight: 10 }} /><Text style={s.submitText}>Update Password</Text></>
                  }
                </TouchableOpacity>
              </>
            )}

            <View style={s.bottomRow}>
              <Text style={s.bottomNote}>Remember your password?  </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={s.bottomLink}>Sign In →</Text>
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

  hero: { paddingTop: 52, paddingBottom: 32, paddingHorizontal: 24, position: 'relative', overflow: 'hidden' },
  orb1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -50 },
  orb2: { position: 'absolute', width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(245,158,11,0.14)', bottom: 0, left: -35 },
  orb3: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.05)', top: 70, right: 80 },

  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26 },
  backBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 5 },
  badgeText: { color: WHITE, fontSize: 11, fontWeight: '700' },

  heroIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  heroTitle: { fontSize: 28, fontWeight: '900', color: WHITE, letterSpacing: -0.5, marginBottom: 6 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: '500', marginBottom: 24 },

  card: {
    flex: 1, backgroundColor: BG, borderTopLeftRadius: 36, borderTopRightRadius: 36,
    paddingHorizontal: 24, paddingTop: 30, paddingBottom: 48,
    shadowColor: '#000', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 14,
  },

  sectionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  sectionDot: { width: 24, height: 24, borderRadius: 8, backgroundColor: PURPLE, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: SLATE, letterSpacing: 1.2 },

  infoBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#EDE9FE', borderRadius: 12, padding: 12, marginBottom: 20, gap: 8 },
  infoText: { flex: 1, fontSize: 12, color: PURPLE, fontWeight: '500', lineHeight: 18 },

  fieldLabel: { fontSize: 12, fontWeight: '700', color: SLATE, marginBottom: 6, marginLeft: 2 },

  submitBtn: {
    backgroundColor: PURPLE, height: 56, borderRadius: 16, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', marginTop: 4,
    shadowColor: PURPLE, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
  },
  submitText: { color: WHITE, fontSize: 16, fontWeight: '800', letterSpacing: 0.4 },

  strengthWrap: { flexDirection: 'row', alignItems: 'center', marginTop: -6, marginBottom: 14 },
  strengthBars: { flexDirection: 'row', flex: 1, gap: 4, marginRight: 10 },
  strengthBar: { flex: 1, height: 5, borderRadius: 3 },
  strengthLabel: { fontSize: 11, fontWeight: '800', minWidth: 72, textAlign: 'right' },

  rulesCard: {
    backgroundColor: WHITE, borderRadius: 14, padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: BORDER, flexDirection: 'row', flexWrap: 'wrap', gap: 8,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', width: '46%' },
  ruleDot: { width: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  ruleText: { fontSize: 11, color: MUTED, fontWeight: '500' },
  ruleTextOk: { color: '#10B981', fontWeight: '600' },

  bottomRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  bottomNote: { color: MUTED, fontSize: 13, fontWeight: '500' },
  bottomLink: { color: PURPLE, fontWeight: '800', fontSize: 13 },
});
