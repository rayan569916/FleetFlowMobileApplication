import React, { createContext, useState, useContext, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient'; // or 'react-native-linear-gradient'
import Icon from 'react-native-vector-icons/Feather'; // swap for your icon set
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const COLORS = {
  white: '#FFFFFF',
  primaryDark: '#4C1D95',
  primary: '#6C3483',
  primaryLight: '#8B3FE4',
  gold: '#F5A623',
  goldLight: '#FFD54F',
  goldDark: '#E08900',
  textTitle: '#3A1A5C',
  textBody: '#7A6C8A',
};

// Per-type visual language: icon, badge gradient, and primary button gradient
const TYPE_CONFIG = {
  success: {
    icon: 'check',
    badgeGradient: ['#3FCF8E', '#1E9E66'],
    buttonGradient: ['#3FCF8E', '#1E9E66'],
  },
  error: {
    icon: 'x',
    badgeGradient: ['#F16D7A', '#C23B4C'],
    buttonGradient: ['#F16D7A', '#C23B4C'],
  },
  warning: {
    icon: 'alert-triangle',
    badgeGradient: [COLORS.goldLight, COLORS.gold, COLORS.goldDark],
    buttonGradient: [COLORS.goldLight, COLORS.gold, COLORS.goldDark],
  },
  info: {
    icon: 'info',
    badgeGradient: [COLORS.primaryLight, COLORS.primary, COLORS.primaryDark],
    buttonGradient: [COLORS.primaryLight, COLORS.primary, COLORS.primaryDark],
  },
};

// -----------------------------------------------------------------------
// CONTEXT
// -----------------------------------------------------------------------
const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
  const { t } = useTranslation();
  const [alertState, setAlertState] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'info',
    confirmText: 'OK',
    cancelText: null,
    onConfirm: null,
    onCancel: null,
  });

  const showAlert = useCallback(
    ({
      title,
      message,
      type = 'info',
      confirmText = t('alert.defaultConfirm'),
      cancelText = null,
      onConfirm = null,
      onCancel = null,
    }) => {
      setAlertState({
        visible: true,
        title,
        message,
        type,
        confirmText,
        cancelText,
        onConfirm,
        onCancel,
      });
    },
    [t],
  );

  const hideAlert = useCallback(() => {
    setAlertState(prev => ({ ...prev, visible: false }));
  }, []);

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert, alertState }}>
      {children}
      <CustomAlertModal alertState={alertState} hideAlert={hideAlert} />
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

// -----------------------------------------------------------------------
// MODAL
// -----------------------------------------------------------------------
const CustomAlertModal = ({ alertState, hideAlert }) => {
  const {
    visible,
    title,
    message,
    type,
    confirmText,
    cancelText,
    onConfirm,
    onCancel,
  } = alertState;

  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info;

  const handleConfirm = () => {
    hideAlert();
    if (onConfirm) onConfirm();
  };

  const handleCancel = () => {
    hideAlert();
    if (onCancel) onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.cardShadowWrap}>
          <LinearGradient
            colors={['#FFFFFF', '#FCF8FF', '#F4E8FF', '#EBD9FA']}
            locations={[0, 0.3, 0.7, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.card}
          >
            {/* TOP GLASS HIGHLIGHT */}
            <View pointerEvents="none" style={styles.topHighlight} />

            {/* FLOATING ICON BADGE */}
            <View style={styles.badgeOuter}>
              <LinearGradient
                colors={config.badgeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.badgeWrap}
              >
                <View style={styles.badgeHighlight} />
                <Icon name={config.icon} size={28} color={COLORS.white} />
              </LinearGradient>
            </View>

            {/* TITLE */}
            <Text style={styles.title}>{title}</Text>

            {/* MESSAGE */}
            {!!message && <Text style={styles.message}>{message}</Text>}

            {/* ACTIONS */}
            <View style={styles.actionsRow}>
              {cancelText ? (
                <TouchableOpacity
                  style={styles.secondaryButton}
                  activeOpacity={0.8}
                  onPress={handleCancel}
                >
                  <Text style={styles.secondaryButtonText}>{cancelText}</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={[
                  styles.primaryTouchable,
                  !cancelText && styles.fullWidthButton,
                ]}
                activeOpacity={0.86}
                onPress={handleConfirm}
              >
                <LinearGradient
                  colors={config.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>{confirmText}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
};

export default CustomAlertModal;

// -----------------------------------------------------------------------
// STYLES
// -----------------------------------------------------------------------
const CARD_WIDTH = Math.min(width * 0.86, 340);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(58,26,92,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  cardShadowWrap: {
    width: CARD_WIDTH,
    shadowColor: '#4C1D95',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 14,
  },

  card: {
    borderRadius: 24,
    paddingTop: 34,
    paddingHorizontal: 22,
    paddingBottom: 20,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(157,105,205,0.35)',
  },

  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },

  badgeOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: '#4C1D95',
    shadowColor: '#4C1D95',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },

  badgeWrap: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },

  badgeHighlight: {
    position: 'absolute',
    top: 6,
    left: 12,
    width: 22,
    height: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },

  title: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.textTitle,
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 0.1,
  },

  message: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
    color: COLORS.textBody,
    textAlign: 'center',
    marginBottom: 22,
    paddingHorizontal: 4,
  },

  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },

  secondaryButton: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(108,52,131,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(108,52,131,0.35)',
  },

  secondaryButtonText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.primary,
  },

  primaryTouchable: {
    flex: 1,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },

  fullWidthButton: {
    flex: 1,
  },

  primaryButton: {
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryButtonText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.2,
  },
});
