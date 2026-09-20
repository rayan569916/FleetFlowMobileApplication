import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
} from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { registerToastHandler } from '../services/sessionExpiry';

const ToastContext = createContext(null);

const ICONS = {
  info: 'information-circle',
  success: 'checkmark-circle',
  error: 'close-circle',
  warning: 'alert-circle',
};

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  const hideTimer = useRef(null);

  const hideToast = useCallback(() => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setToast(null));
  }, [opacity]);

  const showToast = useCallback(
    (message, type = 'info', duration = 2600) => {
      if (!message) return;

      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
      }

      setToast({ message, type });
      opacity.setValue(0);
      translateY.setValue(16);

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();

      hideTimer.current = setTimeout(hideToast, duration);
    },
    [opacity, translateY, hideToast],
  );

  // Lets non-React modules (like the axios session-expiry interceptor)
  // trigger a toast without needing access to this context directly.
  useEffect(() => {
    registerToastHandler(showToast);
    return () => registerToastHandler(null);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <ToastView toast={toast} opacity={opacity} translateY={translateY} />
      )}
    </ToastContext.Provider>
  );
};

const ToastView = ({ toast, opacity, translateY }) => {
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        {
          bottom: insets.bottom + 96,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Icon
        name={ICONS[toast.type] || ICONS.info}
        size={18}
        color={COLORS.white}
        style={styles.icon}
      />
      <Text style={styles.text} numberOfLines={2}>
        {toast.message}
      </Text>
    </Animated.View>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    backgroundColor: 'rgba(30,20,45,0.94)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 9999,
  },
  icon: {
    marginRight: 10,
  },
  text: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
