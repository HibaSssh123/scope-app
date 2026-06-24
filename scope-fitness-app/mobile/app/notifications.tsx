import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { EmptyState } from '../src/components/ui/EmptyState';
import { NotificationsApi, AppNotification } from '../src/api/client';
import { colors } from '../src/theme';

const TYPE_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  WORKOUT_REMINDER: 'barbell-outline',
  MEAL_REMINDER: 'restaurant-outline',
  COACH_FEEDBACK: 'chatbubble-ellipses-outline',
  PREMIUM_EXPIRATION: 'star-outline',
  SYSTEM: 'information-circle-outline',
};

export default function Notifications() {
  const [items, setItems] = useState<AppNotification[]>([]);

  const load = useCallback(async () => {
    try { setItems(await NotificationsApi.list()); } catch { /* ignore */ }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function markRead(id: string) {
    try { await NotificationsApi.markRead(id); load(); } catch { /* ignore */ }
  }

  return (
    <Screen>
      <Header title="Notifications" back />
      {items.length === 0 && <EmptyState icon="notifications-off-outline" title="You're all caught up" subtitle="No notifications yet." />}
      {items.map((n) => (
        <Pressable key={n.id} onPress={() => !n.read && markRead(n.id)}>
          <Card style={[styles.card, !n.read && styles.unread]}>
            <View style={styles.iconWrap}>
              <Ionicons name={TYPE_ICON[n.type] ?? 'notifications-outline'} size={18} color={n.read ? colors.muted : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.rowTop}>
                <AppText style={{ fontWeight: '700' }}>{n.title}</AppText>
                {!n.read && <View style={styles.dot} />}
              </View>
              {n.body ? <AppText variant="muted" style={{ marginTop: 4 }}>{n.body}</AppText> : null}
              <AppText variant="tiny" style={{ marginTop: 6 }}>{new Date(n.createdAt).toLocaleString()}</AppText>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12 },
  unread: { borderColor: colors.primary },
  iconWrap: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.cardAlt,
    alignItems: 'center', justifyContent: 'center',
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
