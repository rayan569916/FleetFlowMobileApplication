import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import 'intl-pluralrules';

import en from './locales/en.json';
import ar from './locales/ar.json';
import ur from './locales/ur.json';
import hi from './locales/hi.json';
import bn from './locales/bn.json';
import ml from './locales/ml.json';
import ta from './locales/ta.json';
import te from './locales/te.json';
import kn from './locales/kn.json';
import tl from './locales/tl.json';
import id from './locales/id.json';
import ne from './locales/ne.json';

const resources = {
  en: {
    translation: en,
  },

  ar: {
    translation: ar,
  },

  ur: {
    translation: ur,
  },

  hi: {
    translation: hi,
  },

  bn: {
    translation: bn,
  },

  ml: {
    translation: ml,
  },

  ta: {
    translation: ta,
  },

  te: {
    translation: te,
  },

  kn: {
    translation: kn,
  },

  tl: {
    translation: tl,
  },

  id: {
    translation: id,
  },

  ne: {
    translation: ne,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,

    lng: 'en',

    fallbackLng: 'en',

    compatibilityJSON: 'v4',

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },
  });

export default i18n;