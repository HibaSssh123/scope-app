import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../src/components/Screen';
import { AppText } from '../../src/components/AppText';
import { Avatar } from '../../src/components/ui/Avatar';
import { clearSession, getStoredUser, StoredUser } from '../../src/api/client';
import { colors, spacing } from '../../src/theme';

type Item = { icon: keyof typeof Ionicons.glyphMap; label: string; sub?: string; onPress: () => void; danger?: boolean };

export default function More() {
  const [user, setUser] = useState<StoredUser | null>(null);

  useFocusEffect(useCallback(() => { getStoredUser().then(setUser); }, []));

  async function logout() {
    await clearSession();
    router.replace('/');
  }

  const sections: { title: string; items: Item[] }[] = [
    {
      title: 'Account',
      items: [
        { icon: 'person-outline', label: 'Edit profile', sub: 'Goals, body stats, training days', onPress: () => router.push('/profile-setup?mode=edit') },
        { icon: 'notifications-outline', label: 'Notifications', onPress: () => router.push('/notifications') },
        { icon: 'star-outline', label: 'Premium', sub: 'Manage your subscription', onPress: () => router.push('/subscription') },
      ],
    },
    {
      title: 'Train & Eat',
      items: [
        { icon: 'barbell-outline', label: 'Workouts', sub: 'Programs & exercise library', onPress: () => router.push('/workouts') },
        { icon: 'sparkles-outline', label: 'AI Coach', sub: 'Chat about food & training', onPress: () => router.push('/ai') },
      ],
    },
    ...(user?.role === 'COACH'
      ? [{ title: 'Coaching', items: [{ icon: 'people-outline' as const, label: 'My clients', onPress: () => router.push('/coach') }] }]
      : []),
    ...(user?.role === 'ADMIN'
      ? [{ title: 'Admin', items: [{ icon: 'shield-checkmark-outline' as const, label: 'Platform stats', onPress: () => router.push('/admin') }] }]
      : []),
    {
      title: 'App',
      items: [
        { icon: 'settings-outline', label: 'Settings', onPress: () => router.push('/settings') },
        { icon: 'log-out-outline', label: 'Log out', onPress: logout, danger: true },
      ],
    },
  ];

  return (
    <Screen>
      <AppText variant="title">More</AppText>

      <Card style={styles.profileCard}>
        <Avatar name={user?.fullName} size={56} />
        <View style={{ flex: 1 }}>
          <AppText variant="h3">{user?.fullName || 'Athlete'}</AppText>
          <AppText variant="muted" numberOfLines={1}>{user?.email}</AppText>
        </View>
        {user?.role && user.role !== 'USER' && (
          <View style={styles.roleBadge}><AppText variant="tiny" style={{ color: colors.primary }}>{user.role}</AppText></View>
        )}
      </Card>

      {sections.map((section) => (
        <View key={section.title} style={{ gap: spacing.sm }}>
          <AppText variant="label">{section.title}</AppText>
          <Card style={{ padding: 0 }}>
            {section.items.map((item, i) => (
              <Pressable
                key={item.label}
                onPress={item.onPress}
                style={[styles.row, i < section.items.length - 1 && styles.rowBorder]}
              >
                <Ionicons name={item.icon} size={20} color={item.danger ? colors.danger : colors.muted} />
                <View style={{ flex: 1 }}>
                  <AppText style={item.danger ? { color: colors.danger, fontWeight: '700' } : undefined}>{item.label}</AppText>
                  {item.sub ? <AppText variant="tiny">{item.sub}</AppText> : null}
                </View>
                {!item.danger && <Ionicons name="chevron-forward" size={18} color={colors.mutedDim} />}
              </Pressable>
            ))}
          </Card>
        </View>
      ))}

      <AppText variant="tiny" style={{ textAlign: 'center', marginTop: spacing.md }}>Scope Fitness · v1.0.0</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  roleBadge: { borderColor: colors.primary, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
});
