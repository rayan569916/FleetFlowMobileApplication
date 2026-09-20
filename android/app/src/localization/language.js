import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager } from 'react-native';
import i18n from './i18n';

const LANGUAGE_KEY = '@cargo_app_language';

export const RTL_LANGUAGES = ['ar', 'ur'];

export const LANGUAGES = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
  },
  {
    code: 'tl',
    name: 'Filipino',
    nativeName: 'Filipino',
  },
  {
    code: 'id',
    name: 'Indonesian',
    nativeName: 'Bahasa Indonesia',
  },
  {
    code: 'ne',
    name: 'Nepali',
    nativeName: 'नेपाली',
  },
];

export const isRTL = language => {
  return RTL_LANGUAGES.includes(language);
};

export const getCurrentLanguage = () => {
  return i18n.language || 'en';
};

export const isCurrentRTL = () => {
  return isRTL(getCurrentLanguage());
};

export const changeLanguage = async language => {
  try {
    const rtl = isRTL(language);

    await i18n.changeLanguage(language);

    await AsyncStorage.setItem(LANGUAGE_KEY, language);

    if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }

    return true;
  } catch (error) {
    console.error('Failed to change language:', error);
    return false;
  }
};

export const loadSavedLanguage = async () => {
  try {
    const savedLanguage =
      await AsyncStorage.getItem(LANGUAGE_KEY);

    const language = savedLanguage || 'en';
    const rtl = isRTL(language);

    await i18n.changeLanguage(language);

    if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }

    return language;
  } catch (error) {
    console.error('Failed to load language:', error);

    await i18n.changeLanguage('en');

    return 'en';
  }
};