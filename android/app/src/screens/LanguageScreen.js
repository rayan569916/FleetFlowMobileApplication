import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import { COLORS } from '../constants/theme';
import {
  LANGUAGES,
  changeLanguage,
  loadSavedLanguage,
} from '../localization/language';

const { width } = Dimensions.get('window');

const DESIGN_WIDTH = 440;
const scale = Math.min(width / DESIGN_WIDTH, 1);

const s = value => Math.round(value * scale);

const fs = (value, min = 9) =>
  Math.max(Math.round(value * scale), min);

/* ---------------------------------------------------------
   FLAG MAP
--------------------------------------------------------- */

const LANGUAGE_FLAGS = {
  en: '🇬🇧',
  ar: '🇸🇦',
  ur: '🇵🇰',
  hi: '🇮🇳',
  bn: '🇧🇩',
  ml: '🇮🇳',
  ta: '🇮🇳',
  te: '🇮🇳',
  kn: '🇮🇳',
  tl: '🇵🇭',
  id: '🇮🇩',
  ne: '🇳🇵',
};

/* ---------------------------------------------------------
   SCREEN
--------------------------------------------------------- */

const LanguageScreen = ({ navigation }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await loadSavedLanguage();

      if (savedLanguage) {
        setSelectedLanguage(savedLanguage);
      }
    } catch (error) {
      console.log('Failed to load saved language:', error);
    }
  };

  /* -------------------------------------------------------
     SELECT LANGUAGE
  ------------------------------------------------------- */

  const handleLanguageSelect = language => {
    setSelectedLanguage(language.code);
  };

  /* -------------------------------------------------------
     CONFIRM LANGUAGE
  ------------------------------------------------------- */

  const handleConfirm = async () => {
    try {
      await changeLanguage(selectedLanguage);

      if (navigation) {
        navigation.goBack();
      }
    } catch (error) {
      console.log('Failed to change language:', error);
    }
  };

  /* -------------------------------------------------------
     RENDER LANGUAGE CARD
  ------------------------------------------------------- */

  const renderLanguage = ({ item }) => {
    const isSelected = selectedLanguage === item.code;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => handleLanguageSelect(item)}
        style={[
          styles.languageCard,
          isSelected && styles.languageCardSelected,
        ]}
      >
        {/* Selected Check */}

        {isSelected && (
          <View style={styles.selectedCheck}>
            <Icon
              name="checkmark"
              size={s(13)}
              color={COLORS.white}
            />
          </View>
        )}

        {/* Flag */}

        <Text style={styles.flag}>
          {LANGUAGE_FLAGS[item.code] || '🌐'}
        </Text>

        {/* Language Name */}

        <Text
          style={[
            styles.languageName,
            isSelected && styles.languageNameSelected,
          ]}
          numberOfLines={1}
        >
          {item.name}
        </Text>

        {/* Native Name */}

        <Text
          style={[
            styles.nativeName,
            isSelected && styles.nativeNameSelected,
          ]}
          numberOfLines={1}
        >
          {item.nativeName}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.white}
      />

      <View style={styles.container}>

        {/* -------------------------------------------------
            HEADER
        ------------------------------------------------- */}

        <View style={styles.header}>

          {/* Back */}

          <TouchableOpacity
            style={styles.headerButton}
            activeOpacity={0.7}
            onPress={() => navigation?.goBack()}
          >
            <Icon
              name="chevron-back"
              size={s(24)}
              color={COLORS.black}
            />
          </TouchableOpacity>

          {/* Title */}

          <Text style={styles.headerTitle}>
            Language
          </Text>

          {/* Confirm */}

          <TouchableOpacity
            style={styles.confirmButton}
            activeOpacity={0.85}
            onPress={handleConfirm}
          >
            <Icon
              name="checkmark"
              size={s(19)}
              color={COLORS.white}
            />
          </TouchableOpacity>

        </View>

        {/* -------------------------------------------------
            LANGUAGE GRID
        ------------------------------------------------- */}

        <FlatList
          data={LANGUAGES}
          renderItem={renderLanguage}
          keyExtractor={item => item.code}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.gridContent}
          removeClippedSubviews={false}
        />

      </View>
    </SafeAreaView>
  );
};

export default LanguageScreen;

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    marginBottom: s(100)
  },

  /* -------------------------------------------------------
     HEADER
  ------------------------------------------------------- */

  header: {
    height: s(68),
    paddingHorizontal: s(18),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: s(25)
  },

  headerButton: {
    width: s(40),
    height: s(40),
    alignItems: 'flex-start',
    justifyContent: 'center',
  },

  headerTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',

    fontSize: fs(19),
    fontWeight: '700',
    color: COLORS.black,
    letterSpacing: -0.3,
  },

  confirmButton: {
    width: s(38),
    height: s(30),
    borderRadius: s(15),

    backgroundColor: '#FF3B4F',

    alignItems: 'center',
    justifyContent: 'center',

    marginLeft: 'auto',
  },

  /* -------------------------------------------------------
     GRID
  ------------------------------------------------------- */

  gridContent: {
    paddingHorizontal: s(18),
    paddingTop: s(8),
    paddingBottom: s(30),
  },

  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: s(12),
  },

  /* -------------------------------------------------------
     LANGUAGE CARD
  ------------------------------------------------------- */

  languageCard: {
    width: '48.2%',
    minHeight: s(128),

    backgroundColor: '#FFFFFF',

    borderWidth: 1,
    borderColor: '#EEF0F3',

    borderRadius: s(9),

    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: s(8),
    paddingVertical: s(14),

    position: 'relative',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.035,
    shadowRadius: 5,

    elevation: 1,
  
  },

  languageCardSelected: {
    borderColor: '#E76A7A',
    borderWidth: 1.4,

    backgroundColor: '#FFFDFD',

    shadowColor: '#E76A7A',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,

    elevation: 2,
  },

  /* -------------------------------------------------------
     FLAG
  ------------------------------------------------------- */

  flag: {
    fontSize: fs(34),
    lineHeight: s(40),

    marginBottom: s(8),

    textAlign: 'center',
  },

  /* -------------------------------------------------------
     LANGUAGE TEXT
  ------------------------------------------------------- */

  languageName: {
    fontSize: fs(13),
    fontWeight: '600',

    color: '#202124',

    textAlign: 'center',

    marginBottom: s(3),
  },

  languageNameSelected: {
    color: '#401B69',
  },

  nativeName: {
    fontSize: fs(10),
    fontWeight: '400',

    color: '#8A8F98',

    textAlign: 'center',
  },

  nativeNameSelected: {
    color: '#6C3483',
  },

  /* -------------------------------------------------------
     SELECTED CHECK
  ------------------------------------------------------- */

  selectedCheck: {
    position: 'absolute',

    top: s(7),
    right: s(7),

    width: s(22),
    height: s(22),

    borderRadius: s(11),

    backgroundColor: '#6C3483',

    alignItems: 'center',
    justifyContent: 'center',

    zIndex: 10,
  },
});