import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { NOTIFICATIONS, NOTIFICATION_ICONS } from '../constants/dummyData';

const NotificationScreen = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const getIcon = (type) => NOTIFICATION_ICONS[type] || NOTIFICATION_ICONS.update;

  const handleMarkAllRead = () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true }))
    );
  };

  const renderItem = ({ item }) => {
    const iconData = getIcon(item.type);

    return (
      <TouchableOpacity style={[styles.notificationCard, !item.isRead && styles.unreadCard]}>
        <View style={styles.iconContainer}>
          <Icon name={iconData.name} size={28} color={iconData.color} />
        </View>

        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.notifTitle}>{item.title}</Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notifMessage} numberOfLines={2}>{item.message}</Text>
          <Text style={styles.notifTime}>{item.time}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header Section */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('notifications.title')}</Text>
        <TouchableOpacity onPress={handleMarkAllRead}>
          <Text style={styles.markReadText}>{t('notifications.markAllRead')}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listPadding}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="notifications-off-outline" size={80} color="#ccc" />
            <Text style={styles.emptyText}>{t('notifications.emptyText')}</Text>
          </View>
        }
      />
    </View>
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 50,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerTitle: { fontSize: FONTS.title, fontWeight: 'bold', color: COLORS.primary },
  markReadText: { color: COLORS.accent, fontWeight: 'bold', fontSize: FONTS.body },
  listPadding: { paddingVertical: SPACING.sm },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginVertical: 6,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
    backgroundColor: COLORS.unreadBg,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.iconBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  textContainer: { flex: 1 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notifTitle: { fontSize: FONTS.medium, fontWeight: 'bold', color: COLORS.text },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent },
  notifMessage: { fontSize: FONTS.body, color: COLORS.textLight, marginTop: 4, lineHeight: 20 },
  notifTime: { fontSize: FONTS.small, color: COLORS.textPlaceholder, marginTop: 8 },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: COLORS.textPlaceholder, marginTop: SPACING.sm, fontSize: FONTS.medium },
});