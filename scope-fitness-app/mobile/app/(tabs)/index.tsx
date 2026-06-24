import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../src/components/Screen';
import { AppText } from '../../src/components/AppText';
import { ProgressRing } from '../../src/components/ui/ProgressRing';
import { MacroBar } from '../../src/components/ui/MacroBar';
import { Avatar } from '../../src/components/ui/Avatar';
import { DashboardApi, NutritionApi, WorkoutsApi, DashboardData, NutritionSummary, getStoredUser, StoredUser } from '../../src/api/client';
import { colors, goalLabel, macroColor, spacing } from '../../src/theme';
import { isToday, macroTargets } from '../../src/utils/nutrition';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [summary, setSummary] = useState<NutritionSummary | null>(null);
  const [exerciseCalories, setExerciseCalories] = useState(0);
  const [user, setUser] = useState<StoredUser | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [u, dash, sum, logs] = await Promise.all([
      getStoredUser(),
      DashboardApi.mine().catch(() => null),
      NutritionApi.summary().catch(() => null),
      WorkoutsApi.myLogs().catch(() => []),
    ]);
    setUser(u);
    setData(dash);
    setSummary(sum);
    const burnedToday = (logs || []).filter((l: any) => isToday(l.workoutDate)).reduce((acc: number, l: any) => acc + (l.caloriesBurned || 0), 0);
    setExerciseCalories(burnedToday);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const profile = data?.profile;
  const targets = macroTargets(profile);
  const food = summary?.totals.calories ?? 0;
  const remaining = targets.calories - food + exerciseCalories;
  const firstName = user?.fullName?.split(' ')[0] || 'there';

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.primary} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
    >
      <View style={styles.headerRow}>
        <View>
          <AppText variant="muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</AppText>
          <AppText variant="title">Hi {firstName} 👋</AppText>
        </View>
        <View style={styles.headerActions}>
          <Pressable style={styles.iconBtn} onPress={() => router.push('/notifications')}>
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
            {(data?.unreadNotifications ?? 0) > 0 && <View style={styles.dot} />}
          </Pressable>
          <Pressable onPress={() => router.push('/(tabs)/more')}>
            <Avatar name={user?.fullName} size={40} />
          </Pressable>
        </View>
      </View>

      <Card style={{ alignItems: 'center' }}>
        <AppText variant="label">Calories remaining</AppText>
        <View style={{ marginVertical: spacing.md }}>
          <ProgressRing size={180} strokeWidth={16} progress={targets.calories > 0 ? food / targets.calories : 0}>
            <AppText style={styles.ringValue}>{Math.max(0, Math.round(remaining))}</AppText>
            <AppText variant="muted">kcal left</AppText>
          </ProgressRing>
        </View>

        <View style={styles.equationRow}>
          <EquationItem label="Goal" value={targets.calories} />
          <AppText style={styles.op}>−</AppText>
          <EquationItem label="Food" value={food} color={colors.primary} />
          <AppText style={styles.op}>+</AppText>
          <EquationItem label="Exercise" value={exerciseCalories} color={colors.blue} />
          <AppText style={styles.op}>=</AppText>
          <EquationItem label="Remaining" value={remaining} color={colors.textStrong} />
        </View>

        <View style={styles.macroRow}>
          <MacroBar label="Protein" value={summary?.totals.protein ?? 0} target={targets.protein} color={macroColor.protein} />
          <MacroBar label="Carbs" value={summary?.totals.carbs ?? 0} target={targets.carbs} color={macroColor.carbs} />
          <MacroBar label="Fat" value={summary?.totals.fat ?? 0} target={targets.fat} color={macroColor.fat} />
        </View>
      </Card>

      <View style={styles.quickRow}>
        <QuickAction icon="restaurant-outline" label="Log food" onPress={() => router.push('/food-search?mealType=SNACK')} />
        <QuickAction icon="barbell-outline" label="Workout" onPress={() => router.push('/workouts')} />
        <QuickAction icon="scale-outline" label="Weigh in" onPress={() => router.push('/(tabs)/progress')} />
        <QuickAction icon="sparkles-outline" label="AI Coach" onPress={() => router.push('/ai')} />
      </View>

      <View style={styles.statsGrid}>
        <Stat label="Goal" value={goalLabel[profile?.fitnessGoal ?? ''] || '—'} />
        <Stat label="Workouts" value={String(data?.workoutsCompleted ?? 0)} />
        <Stat label="Latest weight" value={data?.latestWeight ? `${data.latestWeight.weightKg} kg` : '—'} />
        <Stat label="Plan" value={data?.subscription?.status ? cap(data.subscription.status) : 'Free'} />
      </View>
    </Screen>
  );
}

function EquationItem({ label, value, color = colors.text }: { label: string; value: number; color?: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <AppText style={{ color, fontWeight: '800', fontSize: 16 }}>{Math.round(value)}</AppText>
      <AppText variant="tiny">{label}</AppText>
    </View>
  );
}

function QuickAction({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.quickAction} onPress={onPress}>
      <View style={styles.quickIcon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <AppText variant="tiny" style={{ color: colors.text }}>{label}</AppText>
    </Pressable>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="label">{label}</AppText>
      <AppText style={styles.statValue}>{value}</AppText>
    </View>
  );
}
function cap(s: string) { return s.charAt(0) + s.slice(1).toLowerCase(); }

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
  },
  dot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger },
  ringValue: { color: colors.textStrong, fontSize: 32, fontWeight: '800' },
  equationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: spacing.sm },
  op: { color: colors.muted, fontSize: 16, fontWeight: '700' },
  macroRow: { flexDirection: 'row', gap: spacing.lg, alignSelf: 'stretch', marginTop: spacing.xl },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between' },
  quickAction: { alignItems: 'center', gap: 6, width: 76 },
  quickIcon: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.card,
    borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  stat: {
    width: '47%', backgroundColor: colors.card, borderColor: colors.border,
    borderWidth: 1, borderRadius: 16, padding: spacing.lg,
  },
  statValue: { color: colors.textStrong, fontSize: 19, fontWeight: '800', marginTop: 4 },
});
