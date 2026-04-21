import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../constants/theme';
import { useAlert } from '../context/AlertContext';

const { width } = Dimensions.get('window');

const AlertModal = () => {
  const { alertState, hideAlert } = useAlert();
  const { visible, title, message, type, confirmText, cancelText, onConfirm, onCancel } = alertState;
  
  const scaleValue = useRef(new Animated.Value(0)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleValue.setValue(0);
      opacityValue.setValue(0);
    }
  }, [visible]);

  const handleConfirm = () => {
    hideAlert();
    if (onConfirm) onConfirm();
  };

  const handleCancel = () => {
    hideAlert();
    if (onCancel) onCancel();
  };

  const getHeaderStyle = () => {
    switch (type) {
      case 'success': return { icon: 'checkmark-circle', color: COLORS.success };
      case 'error': return { icon: 'close-circle', color: COLORS.danger };
      case 'warning': return { icon: 'alert-circle', color: COLORS.warning };
      default: return { icon: 'information-circle', color: COLORS.primary };
    }
  };

  const header = getHeaderStyle();

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={hideAlert}
    >
      <View style={styles.overlay}>
        <Animated.View 
          style={[
            styles.backdrop, 
            { opacity: opacityValue }
          ]} 
        />
        <Animated.View 
          style={[
            styles.container, 
            { 
              transform: [{ scale: scaleValue }],
              opacity: opacityValue,
            },
            SHADOW.glow
          ]}
        >
          <View style={styles.content}>
            <View style={[styles.iconContainer, { backgroundColor: header.color + '15' }]}>
              <Icon name={header.icon} size={60} color={header.color} />
            </View>
            
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
            
            <View style={styles.footer}>
              {cancelText && (
                <TouchableOpacity 
                  style={[styles.button, styles.secondaryButton]} 
                  onPress={handleCancel}
                >
                  <Text style={styles.secondaryButtonText}>{cancelText}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                style={[styles.button, { backgroundColor: header.color }]} 
                onPress={handleConfirm}
              >
                <Text style={styles.buttonText}>{confirmText}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default AlertModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.6)', // Glassmorphism backdrop
  },
  container: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  content: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.title,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  message: {
    fontSize: FONTS.body,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  footer: {
    flexDirection: 'row',
    width: '100%',
    gap: SPACING.md,
  },
  button: {
    flex: 1,
    height: 54,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryButtonText: {
    color: COLORS.textLight,
    fontWeight: '600',
    fontSize: 15,
  },
});
