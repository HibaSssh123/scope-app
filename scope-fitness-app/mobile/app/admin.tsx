import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { EmptyState } from '../src/components/ui/EmptyState';
import { AdminApi } from '../src/api/client';
import { colors, spacing } from '../src/theme';

type Stats = { users: number; coaches: number; workouts: number; meals: number; premiumSubscriptions: number };
type AdminUser = { id: string; email: string; fullName: string; role: string; isActive: boolean; createdAt: string };

export default function Admin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([AdminApi.stats(), AdminApi.users()])
      .then(([s, u]) => { setStats(s); setUsers(u); })
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <Screen>
        <Header title="Platform stats" back />
        <EmptyState icon="lock-closed-outline" title="Admin access only" subtitle="Log in as admin@scopefitness.app to use this view." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="Platform stats" back />

      <View style={styles.grid}>
        <StatCard icon="people-outline" label="Total users" value={stats?.users} />
        <StatCard icon="ribbon-outline" label="Coaches" value={stats?.coaches} />
        <StatCard icon="barbell-outline" label="Workouts logged" value={stats?.workouts} />
        <StatCard icon="restaurant-outline" label="Meals logged" value={stats?.meals} />
        <StatCard icon="star-outline" label="Premium subs" value={stats?.premiumSubscriptions} wide />
      </View>

      <AppText variant="label">All users ({users.length})</AppText>
      <Card style={{ padding: 0 }}>
        {users.map((u, i) => (
          <View key={u.id} style={[styles.userRow, i < users.length - 1 && styles.rowBorder]}>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontWeight: '700' }}>{u.fullName}</AppText>
              <AppText variant="muted" numberOfLines={1}>{u.email}</AppText>
            </View>
            <View style={styles.roleBadge}><AppText variant="tiny" style={{ color: colors.primary }}>{u.role}</AppText></View>
            {!u.isActive && <View style={styles.inactiveBadge}><AppText variant="tiny" style={{ color: colors.danger }}>Inactive</AppText></View>}
          </View>
        ))}
      </Card>
    </Screen>
  );
}

function StatCard({ icon, label, value, wide }: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: number; wide?: boolean }) {
  return (
    <View style={[styles.statCard, wide && { width: '100%' }]}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <AppText style={styles.statValue}>{value ?? '—'}</AppText>
      <AppText variant="tiny">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: {
    width: '47%', backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1,
    borderRadius: 16, padding: spacing.lg, gap: 4,
  },
  statValue: { color: colors.textStrong, fontSize: 22, fontWeight: '800' },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  roleBadge: { borderColor: colors.primary, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  inactiveBadge: { borderColor: colors.danger, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 6 },
});
