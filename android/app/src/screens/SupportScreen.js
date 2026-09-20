import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Image,
  ImageBackground,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SPACING, SHADOW } from '../constants/theme';
import { FAQ_LIST } from '../constants/dummyData';
import GuestGate from '../components/GuestGate';
import { openWhatsAppChat } from '../services/WhatsAppServices';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
const supportBg = require('../assets/icons/support-bg.png');
const supportIcon = require('../assets/icons/support-icon.png');
const whatsappIcon = require('../assets/icons/whatsapp-icon.png');
const mapRight = require('../assets/icons/map-right.png');
const whatsappCard = require('../assets/icons/whatsapp-card.png');
const FaqItem = ({ questionKey, answerKey, icon }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = React.useState(false);

  return (
    <TouchableOpacity
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.86}
      style={styles.faqTouchable}
    >
      <LinearGradient
        colors={['#FFFFFF', '#FCF8FF', '#F4E8FF', '#EBD9FA']}
        locations={[0, 0.28, 0.72, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.faqCard}
      >
        {/* TOP GLASS HIGHLIGHT */}
        <View pointerEvents="none" style={styles.faqTopHighlight} />

        {/* PURPLE BOTTOM GLOW */}
        <View pointerEvents="none" style={styles.faqBottomGlow} />

        <View style={styles.faqHeader}>
          {/* ICON */}
          <View style={styles.faqIconOuter}>
            <LinearGradient
              colors={['#8B3FE4', '#6C3483', '#4C1D95']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.faqIconWrap}
            >
              <View style={styles.faqIconHighlight} />
              <Icon name={icon} size={16} color={COLORS.white} />
            </LinearGradient>
          </View>

          {/* QUESTION */}
          <Text style={styles.faqQuestion} numberOfLines={2}>
            {t(questionKey)}
          </Text>

          {/* CHEVRON */}
          <View style={styles.faqChevronWrap}>
            <Icon
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={COLORS.primary}
            />
          </View>
        </View>

        {/* ANSWER */}
        {expanded && <Text style={styles.faqAnswer}>{t(answerKey)}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const SupportScreen = () => {
  const { t } = useTranslation();
  const [supportContacts, setSupportContacts] = useState({
    phone: '',
    email: '',
    whatsapp: '',
    message_template: t('support.whatsappGreeting'),
    office: { name: '', address: '' },
  });

  useEffect(() => {
    const fetchSupportContacts = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;

        const response = await axios.get(
          `${API_URL}/api/mobile/customer_support_details`,
        );
        const data = response.data || {};
        setSupportContacts({
          phone: data.phone || '',
          email: data.email || '',
          whatsapp: data.whatsapp || '',
          message_template: data.message_template || t('support.whatsappGreeting'),
          office: {
            name: data.office?.name || t('support.mainOffice'),
            address:
              data.office?.address ||
              t('support.officeAddress'),
          },
        });
      } catch (error) {
        console.log('Error fetching support contacts', error);
      }
    };

    fetchSupportContacts();
  }, []);

  const ContactCard = ({ icon, title, value, iconColor, onPress }) => {
    const isEmail = icon === 'mail';

    return (
      <TouchableOpacity
        style={styles.contactTouchable}
        onPress={onPress}
        activeOpacity={0.86}
      >
        <LinearGradient
          colors={['#FFFFFF', '#FBF8FF', '#F5EEFF', '#EEE2FA']}
          locations={[0, 0.35, 0.72, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.contactCard}
        >
          {/* subtle glossy highlight */}
          <View pointerEvents="none" style={styles.contactTopHighlight} />

          {/* subtle decorative glow on right */}
          <View
            pointerEvents="none"
            style={[
              styles.contactBackgroundGlow,
              isEmail && styles.contactBackgroundGlowEmail,
            ]}
          />

          {/* ICON */}
          <View
            style={[
              styles.contactIconWrap,
              isEmail && styles.contactIconWrapEmail,
            ]}
          >
            <Icon name={icon} size={20} color={iconColor} />
          </View>

          {/* TEXT */}
          <View style={styles.contactTextWrap}>
            <Text
              style={[styles.contactTitle, isEmail && styles.contactTitleEmail]}
              numberOfLines={1}
            >
              {title}
            </Text>

            <Text style={styles.contactValue} numberOfLines={1}>
              {value}
            </Text>
          </View>

          {/* ARROW */}
          <View
            style={[styles.contactArrow, isEmail && styles.contactArrowEmail]}
          >
            <Icon
              name="arrow-forward"
              size={9}
              color={isEmail ? '#D89A22' : COLORS.primary}
            />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const phone = supportContacts.phone || '0543764900';
  const email = supportContacts.email || 'info@captaincargo.co';
  const officeName = supportContacts.office?.name || t('support.mainOffice');
  const officeAddress =
    supportContacts.office?.address ||
    t('support.officeAddress');

  const openDialer = () => {
    if (!phone) return;
    Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
  };

  const openEmail = () => {
    if (!email) return;
    Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(t('support.emailSubject'))}`);
  };

  return (
    <GuestGate message={t('support.guestGateMessage')}>
      <View style={styles.container}>
        <ImageBackground
          source={supportBg}
          style={styles.background}
          resizeMode="stretch"
        >
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.bodyPanel}>
              <View style={styles.helpHeader}>
                <Image source={supportIcon} style={styles.supportIcon} />
                <View style={styles.helpTextWrap}>
                  <Text style={styles.helpTitle}>
                    {t('support.helpTitlePrefix')}<Text style={styles.helpAccent}>{t('support.helpTitleAccent')}</Text>
                  </Text>
                  <Text style={styles.helpSubtitle}>
                    {t('support.helpSubtitle')}
                  </Text>
                </View>
              </View>

              <View style={styles.contactRow}>
                <ContactCard
                  icon="call"
                  title={t('support.callUs')}
                  value={phone}
                  iconColor={COLORS.primary}
                  onPress={openDialer}
                />
                <ContactCard
                  icon="mail"
                  title={t('support.emailUs')}
                  value={email}
                  iconColor="#D89A22"
                  onPress={openEmail}
                />
              </View>

              <TouchableOpacity
                onPress={() =>
                  openWhatsAppChat(
                    supportContacts.message_template,
                    supportContacts.whatsapp || phone,
                  )
                }
                activeOpacity={0.86}
                style={styles.whatsappButton}
              >
                <Image
                  source={whatsappCard}
                  style={styles.whatsappBackground}
                  resizeMode="stretch"
                  pointerEvents="none"
                />

                {/* WhatsApp icon */}
                <Image source={whatsappIcon} style={styles.whatsappImage} />

                {/* Text */}
                <Text style={styles.whatsappText}>{t('support.chatOnWhatsapp')}</Text>

                {/* Arrow */}
                <View style={styles.whatsappArrow}>
                  <Icon name="arrow-forward" size={17} color={COLORS.primary} />
                </View>
              </TouchableOpacity>
                            <TouchableOpacity
                style={styles.locationCard}
                activeOpacity={0.86}
              >
                {/* Map artwork */}
                <Image
                  source={mapRight}
                  style={styles.mapRight}
                  resizeMode="cover"
                  pointerEvents="none"
                />

                {/* Fade map into the white card */}
                <LinearGradient
                  colors={[
                    'rgba(255,255,255,1)',
                    'rgba(255,255,255,0.92)',
                    'rgba(255,255,255,0.55)',
                    'rgba(255,255,255,0)',
                  ]}
                  locations={[0, 0.25, 0.55, 1]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.mapFade}
                  pointerEvents="none"
                />

                {/* Location icon */}
                <View style={styles.locationIconWrap}>
                  <Icon name="location" size={22} color={COLORS.primary} />
                </View>

                {/* Office information */}
                <View style={styles.locationTextWrap}>
                  <Text style={styles.locationTitle}>{officeName}</Text>

                  <Text style={styles.locationAddress} numberOfLines={2}>
                    {officeAddress}
                  </Text>
                </View>

                {/* Arrow */}
                <View style={styles.locationArrow}>
                  <Icon name="arrow-forward" size={14} color={COLORS.primary} />
                </View>
              </TouchableOpacity>

              <View style={styles.faqList}>
                {FAQ_LIST.map((faq, index) => (
                  <FaqItem
                    key={`${faq.questionKey}-${index}`}
                    questionKey={faq.questionKey}
                    answerKey={faq.answerKey}
                    icon={faqIconForIndex(index)}
                  />
                ))}
              </View>


            </View>
          </ScrollView>
        </ImageBackground>
      </View>
    </GuestGate>
  );
};

const faqIconForIndex = index => {
  const icons = ['cube', 'close-circle', 'calculator'];
  return icons[index] || 'help-circle';
};

export default SupportScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F0FF',
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingTop: 158,
    paddingBottom: 104,
  },

  hero: {
    width: '100%',
    height: 264,
  },

  heroImage: {
    resizeMode: 'stretch',
  },
  bodyPanel: {
    minHeight: 560,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    marginTop: 75,
  },
  helpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  supportIcon: {
    width: 65,
    height: 65,
    resizeMode: 'contain',
    marginRight: 14,
  },
  helpTextWrap: {
    flex: 1,
  },
  helpTitle: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '900',
  },
  helpAccent: {
    color: COLORS.accent,
  },
  helpSubtitle: {
    color: '#7B6B86',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    marginTop: 3,
  },
  whatsappBackground: {
    position: 'absolute',

    left: 0,
    top: 0,
    right: 0,
    bottom: 0,

    width: '100%',
    height: '100%',
  },
  whatsappButton: {
    height: 60,

    borderRadius: 26,

    overflow: 'hidden',

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    position: 'relative',

    borderWidth: 0,

    shadowColor: '#04B845',
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.32,
    shadowRadius: 12,

    elevation: 9,
  },
  whatsappImage: {
    width: 34,
    height: 34,

    resizeMode: 'contain',

    marginRight: 10,

    zIndex: 2,
  },

  whatsappText: {
    color: COLORS.white,

    fontSize: 15,

    fontWeight: '900',

    zIndex: 2,
  },

  whatsappArrow: {
    width: 31,
    height: 31,

    borderRadius: 16,

    backgroundColor: 'rgba(255,255,255,0.18)',

    alignItems: 'center',
    justifyContent: 'center',

    marginLeft: 18,

    zIndex: 2,
  },

  mapRight: {
    position: 'absolute',
    right: -2,
    top: 0,
    width: width * 0.55,
    height: '100%',
    opacity: 0.72,
  },

  mapFade: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: width * 0.55,
    height: '100%',
  },

  locationCard: {
    height: 75,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    marginTop: 17,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,

    borderWidth: 1,
    borderColor: 'rgba(108,52,131,0.12)',

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  locationIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,

    backgroundColor: 'rgba(108,52,131,0.14)',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 10,
    zIndex: 3,
  },

  locationTextWrap: {
    flex: 1,
    justifyContent: 'center',
    zIndex: 3,
    paddingRight: 8,
  },

  locationTitle: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '900',
    color: COLORS.primary,
    marginBottom: 2,
  },

  locationAddress: {
    fontSize: 7,
    lineHeight: 9,
    fontWeight: '500',
    color: '#777184',
    maxWidth: '100%',
  },

  locationArrow: {
    width: 21,
    height: 21,
    borderRadius: 11,

    backgroundColor: 'rgba(108,52,131,0.12)',

    alignItems: 'center',
    justifyContent: 'center',

    zIndex: 4,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 17,
  },

  contactTouchable: {
    flex: 1,

    // The shadow MUST be outside the gradient.
    shadowColor: '#6C3483',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,

    elevation: 6,
  },

  contactCard: {
    height: 96,

    borderRadius: 14,

    paddingLeft: 9,
    paddingTop: 8,
    paddingRight: 8,
    paddingBottom: 7,

    overflow: 'hidden',

    borderWidth: 1,
    borderColor: 'rgba(108,52,131,0.14)',

    justifyContent: 'flex-start',
  },

  /* Thin bright line at the top of the card */
  contactTopHighlight: {
    position: 'absolute',

    top: 0,
    left: 10,
    right: 10,

    height: 1,

    backgroundColor: 'rgba(255,255,255,0.95)',
  },

  /* Very subtle decorative glow toward right side */
  contactBackgroundGlow: {
    position: 'absolute',

    right: -12,
    top: -10,

    width: 62,
    height: 62,

    borderRadius: 31,

    backgroundColor: 'rgba(108,52,131,0.035)',
  },

  contactBackgroundGlowEmail: {
    backgroundColor: 'rgba(216,154,34,0.045)',
  },

  /* ICON CIRCLE */
  contactIconWrap: {
    width: 40,
    height: 40,

    borderRadius: 20,

    backgroundColor: '#E6D9F5',

    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: 5,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 3,

    elevation: 2,
  },

  contactIconWrapEmail: {
    backgroundColor: '#F9EAC9',

    shadowColor: '#D89A22',
    shadowOpacity: 0.14,
  },

  /* TEXT CONTAINER */
  contactTextWrap: {
    justifyContent: 'flex-start',

    paddingLeft: 0,
    paddingRight: 25,
  },

  contactTitle: {
    color: '#4C1D95',

    fontSize: 10,
    lineHeight: 12,

    fontWeight: '900',

    marginBottom: 1,
  },

  contactTitleEmail: {
    color: '#D89A22',
  },

  contactValue: {
    color: '#17121D',

    fontSize: 8,
    lineHeight: 10,

    fontWeight: '800',

    letterSpacing: 0,
  },

  /* SMALL CIRCULAR ARROW */
  contactArrow: {
    position: 'absolute',

    right: 7,
    bottom: 7,

    width: 14,
    height: 14,

    borderRadius: 7,

    backgroundColor: 'rgba(108,52,131,0.16)',

    alignItems: 'center',
    justifyContent: 'center',

    borderWidth: 1,
    borderColor: 'rgba(108,52,131,0.08)',
  },

  contactArrowEmail: {
    backgroundColor: 'rgba(216,154,34,0.16)',
    borderColor: 'rgba(216,154,34,0.10)',
  },
  faqList: {
    marginTop: 15,
    gap: 7,
    paddingHorizontal: 1,
  },

  faqTouchable: {
    width: '100%',

    // Strong purple shadow directly below the card
    shadowColor: '#6C3483',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.32,
    shadowRadius: 4,
    elevation: 6,
  },

  faqCard: {
    minHeight: 43,

    borderRadius: 10,

    paddingHorizontal: 7,
    paddingVertical: 3,

    justifyContent: 'center',

    overflow: 'hidden',

    borderWidth: 1,
    borderColor: 'rgba(145,91,194,0.42)',
  },

  faqHeader: {
    flex: 1,

    height: '100%',

    flexDirection: 'row',
    alignItems: 'center',
  },

  /* Very subtle white shine across the top */
  faqTopHighlight: {
    position: 'absolute',

    top: 0,
    left: 9,
    right: 9,

    height: 1,

    backgroundColor: 'rgba(255,255,255,0.95)',
  },

  /* Purple glow along bottom edge */
  faqBottomGlow: {
    position: 'absolute',

    left: 4,
    right: 4,
    bottom: 0,

    height: 2,

    borderRadius: 2,

    backgroundColor: 'rgba(108,52,131,0.38)',
  },
  faqIconOuter: {
    width: 29,
    height: 29,

    borderRadius: 15,

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 10,

    backgroundColor: '#6C3483',

    shadowColor: '#6C3483',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.35,
    shadowRadius: 3,

    elevation: 4,
  },

  faqIconWrap: {
    width: 27,
    height: 27,

    borderRadius: 14,

    alignItems: 'center',
    justifyContent: 'center',

    overflow: 'hidden',

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.30)',
  },

  faqIconHighlight: {
    position: 'absolute',

    top: 2,
    left: 4,

    width: 10,
    height: 4,

    borderRadius: 5,

    backgroundColor: 'rgba(255,255,255,0.20)',
  },
  faqQuestion: {
    flex: 1,

    color: '#54217F',

    fontSize: 9,

    lineHeight: 11,

    fontWeight: '900',

    paddingRight: 4,
  },
  faqChevronWrap: {
    width: 22,
    height: 22,

    borderRadius: 11,

    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: 'rgba(255,255,255,0.22)',

    marginLeft: 2,
  },
  faqAnswer: {
    color: '#766783',
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '600',
    paddingLeft: 43,
    paddingRight: 14,
    paddingBottom: 11,
    paddingTop: 2,
  },
});
