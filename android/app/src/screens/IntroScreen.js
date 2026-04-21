// screens/IntroScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  StatusBar,
  Dimensions,
  Image
} from 'react-native';
import { COLORS, FONTS, SPACING, SHADOW } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function IntroScreen({ navigation }) {
  return (
    <View style={{ flex: 1 }}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <ImageBackground
        source={require('../assets/icons/background.png')}
        style={styles.container}
      >
        <View style={styles.overlay}>
          <View style={styles.content}>
            <View style={styles.logoBadge}>
              <Image source={require('../assets/icons/captain_cargo_logo_purple.png')} style={styles.logo} />
            </View>
            <Text style={styles.title}>
              Logistics and Shipping{'\n'}
              <Text style={{ color: COLORS.accent, fontWeight: '900' }}>Reimagined.</Text>
            </Text>
            <Text style={styles.subtitle}>
              Fast, secure, and reliable shipping solutions for your global business needs.
            </Text>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.buttonText}>Get Started</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => navigation.navigate('SignUp')}
              style={styles.secondaryBtn}
            >
              <Text style={styles.footerText}>
                No account yet? <Text style={styles.link}>Create One</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: {
    flex: 1,
    padding: 30,
    backgroundColor: 'rgba(26, 26, 26, 0.65)',
    justifyContent: 'space-between',
  },
  content: {
    marginTop: 100,
  },
  logoBadge: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.accent,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    ...SHADOW,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.primary,
  },
  title: {
    color: COLORS.white,
    fontSize: 38,
    fontWeight: 'bold',
    lineHeight: 46,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    marginTop: 20,
    lineHeight: 24,
  },
  footer: {
    marginBottom: 40,
  },
  button: {
    backgroundColor: COLORS.accent,
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
    ...SHADOW,
  },
  buttonText: { 
    color: COLORS.primary, 
    fontWeight: 'bold', 
    fontSize: 16,
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    marginTop: 25,
    alignItems: 'center',
  },
  footerText: {
    color: COLORS.white,
    fontSize: 14,
  },
  link: { 
    color: COLORS.accent, 
    fontWeight: 'bold',
  },
  logo: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
});
