import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { FAQ_LIST } from '../constants/dummyData';
import AppBackground from '../components/AppBackground';
import { openWhatsAppChat } from '../services/WhatsAppServices';
import axios from 'axios';
import { API_URL } from '@env';

const SupportScreen = () => {
  // Communication helpers using centralized contact data
  const [supportContacts, setSupportContacts] = useState({
    phone: '',
    email: '',
    whatsapp: '',
    message_template: 'Hi',
    office: { name: '', address: '' },
  });
  const openDialer = () => {
    if (!supportContacts.phone) return;
    Linking.openURL(`tel:${supportContacts.phone.replace(/\s/g, '')}`);
  };
  const openEmail = () => {
    if (!supportContacts.email) return;
    Linking.openURL(`mailto:${supportContacts.email}?subject=Support Request`);
  };

  useEffect(() => {
    const fetchSupportContacts = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/mobile/customer_support_details`,
        );
        const data = response.data || {};
        setSupportContacts({
          phone: data.phone || '',
          email: data.email || '',
          whatsapp: data.whatsapp || '',
          message_template: data.message_template || 'Hi',
          office: {
            name: data.office?.name || '',
            address: data.office?.address || '',
          },
        });
      } catch (error) {
        console.log('Error fetching support contacts', error);
      }
    };
    fetchSupportContacts();
  }, []);
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <AppBackground />
      {/* Header Section */}
      <View style={styles.header}>
        <Icon name="headset-outline" size={60} color={COLORS.accent} />
        <Text style={styles.title}>How can we help?</Text>
        <Text style={styles.subtitle}>
          Our team is available 24/7 for your logistics needs.
        </Text>
      </View>

      {/* Direct Contact Cards */}
      <View style={styles.contactContainer}>
        <TouchableOpacity style={styles.contactCard} onPress={openDialer}>
          <View style={[styles.iconCircle, { backgroundColor: COLORS.infoBg }]}>
            <Icon name="call" size={24} color={COLORS.info} />
          </View>
          <Text style={styles.contactLabel}>Call Us</Text>
          <Text style={styles.contactValue}>{supportContacts.phone}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={openEmail}>
          <View
            style={[styles.iconCircle, { backgroundColor: COLORS.warningBg }]}
          >
            <Icon name="mail" size={24} color={COLORS.warning} />
          </View>
          <Text style={styles.contactLabel}>Email Us</Text>
          <Text style={styles.contactValue}>{supportContacts.email}</Text>
        </TouchableOpacity>
      </View>

      {/* WhatsApp Action */}
      <TouchableOpacity
        style={styles.whatsappButton}
        onPress={() =>
          openWhatsAppChat(
            supportContacts.message_template,
            supportContacts.whatsapp,
          )
        }
      >
        <Icon name="logo-whatsapp" size={24} color={COLORS.white} />
        <Text style={styles.whatsappText}>Chat on WhatsApp</Text>
      </TouchableOpacity>

      {/* FAQ Section */}
      <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
      {FAQ_LIST.map((faq, index) => (
        <FaqItem key={index} question={faq.question} answer={faq.answer} />
      ))}

      {/* Office Location */}
      <View style={styles.locationCard}>
        <Icon name="location-sharp" size={20} color={COLORS.primary} />
        <View style={styles.locationTextContainer}>
          <Text style={styles.locationTitle}>
            {supportContacts.office?.name}
          </Text>
          <Text style={styles.locationAddress}>
            {supportContacts.office?.address}
          </Text>
        </View>
      </View>

      <Text style={styles.versionText}>App Version 1.0.2</Text>
    </ScrollView>
  );
};

// Sub-component for FAQ rows
const FaqItem = ({ question, answer }) => {
  const [expanded, setExpanded] = React.useState(false);
  return (
    <TouchableOpacity
      style={styles.faqCard}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.7}
    >
      <View style={styles.faqHeader}>
        <Text style={styles.faqQuestion}>{question}</Text>
        <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={COLORS.textLight}
        />
      </View>
      {expanded && <Text style={styles.faqAnswer}>{answer}</Text>}
    </TouchableOpacity>
  );
};

export default SupportScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg },
  header: { alignItems: 'center', marginVertical: SPACING.xxl },
  title: {
    fontSize: FONTS.hero,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.body,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 5,
    paddingHorizontal: SPACING.xxl,
  },

  contactContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  contactCard: {
    backgroundColor: COLORS.white,
    width: '48%',
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    ...SHADOW.soft,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  contactLabel: {
    fontSize: FONTS.small,
    color: COLORS.textPlaceholder,
    fontWeight: 'bold',
  },
  contactValue: {
    fontSize: 10,
    color: COLORS.text,
    marginTop: 2,
    fontWeight: '600',
  },

  whatsappButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.whatsapp,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  whatsappText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: FONTS.medium,
    marginLeft: SPACING.sm,
  },

  sectionTitle: {
    fontSize: FONTS.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  faqCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
    flex: 1,
  },
  faqAnswer: {
    fontSize: FONTS.body,
    color: COLORS.textLight,
    marginTop: SPACING.sm,
    lineHeight: 20,
  },

  locationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.lg,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },
  locationTextContainer: { marginLeft: SPACING.md },
  locationTitle: { fontWeight: 'bold', color: COLORS.text },
  locationAddress: { fontSize: 13, color: COLORS.textLight },
  versionText: {
    textAlign: 'center',
    color: '#ccc',
    marginTop: 40,
    fontSize: FONTS.small,
  },
});
