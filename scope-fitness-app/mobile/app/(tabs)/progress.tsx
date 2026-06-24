import { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../src/components/Screen';
import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/ui/Input';
import { LineChart } from '../../src/components/ui/LineChart';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ProgressApi, ProfilesApi, NutritionApi, Profile, MealLog } from '../../src/api/client';
import { colors, spacing } from '../../src/theme';
import { macroTargets } from '../../src/utils/nutrition';

type Weight = { id: string; weightKg: number; notes?: string; logDate: string };

function dayKey(d: string | Date) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

export default function Progress() {
  const { width } = useWindowDimensions();
  const [weights, setWeights] = useState<Weight[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [value, setValue] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [w, p, m] = await Promise.all([
      ProgressApi.myWeights().catch(() => []),
      ProfilesApi.getMine().catch(() => null),
      NutritionApi.myMeals().catch(() => []),
    ]);
    setWeights(w);
    setProfile(p);
    setMeals(m);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function addWeight() {
    const n = parseFloat(value);
    if (!n || n <= 0) return Alert.alert('Enter a weight', 'Type a number in kg.');
    setSaving(true);
    try {
      await ProgressApi.addWeight(n);
      setValue('');
      await load();
    } catch {
      Alert.alert('Error', 'Could not save weight.');
    } finally {
      setSaving(false);
    }
  }

  const sortedDesc = [...weights].sort((a, b) => +new Date(b.logDate) - +new Date(a.logDate));
  const sortedAsc = [...weights].sort((a, b) => +new Date(a.logDate) - +new Date(b.logDate));
  const latest = sortedDesc[0];
  const start = sortedAsc[0] ?? (profile?.currentWeightKg ? { weightKg: profile.currentWeightKg } : undefined);
  const target = profile?.targetWeightKg;
  const delta = latest && start ? latest.weightKg - start.weightKg : 0;

  let goalPct = 0;
  if (latest && start && target && start.weightKg !== target) {
    goalPct = Math.max(0, Math.min(1, (start.weightKg - latest.weightKg) / (start.weightKg - target)));
  }

  const caloriesByDay = new Map<string, number>();
  meals.forEach((m) => {
    const key = dayKey(m.logDate);
    const cals = m.items.reduce((acc, i) => acc + (i.calories || 0), 0);
    caloriesByDay.set(key, (caloriesByDay.get(key) || 0) + cals);
  });
  const calorieTrend = Array.from(caloriesByDay.entries())
    .sort((a, b) => +new Date(a[0]) - +new Date(b[0]))
    .slice(-14)
    .map(([, cals]) => cals);
  const calorieTarget = macroTargets(profile).calories;
  const avgCalories = calorieTrend.length ? Math.round(calorieTrend.reduce((a, b) => a + b, 0) / calorieTrend.length) : 0;

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.primary} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
    >
      <AppText variant="title">Progress</AppText>

      <Card>
        <AppText variant="label">Current weight</AppText>
        <AppText style={styles.big}>{latest ? `${latest.weightKg} kg` : '—'}</AppText>
        {weights.length > 1 && (
          <AppText style={{ color: delta <= 0 ? colors.primary : colors.danger, fontWeight: '700' }}>
            <Ionicons name={delta <= 0 ? 'arrow-down' : 'arrow-up'} size={13} color={delta <= 0 ? colors.primary : colors.danger} /> {Math.abs(delta).toFixed(1)} kg since you started
          </AppText>
        )}
        <View style={{ marginTop: spacing.lg, alignSelf: 'center' }}>
          {sortedAsc.length >= 2 ? (
            <LineChart data={sortedAsc.slice(-14).map((w) => w.weightKg)} width={width - spacing.xl * 2 - spacing.lg * 2} />
          ) : (
            <EmptyState icon="trending-up-outline" title="Not enough data yet" subtitle="Log your weight a few times to see a trend." />
          )}
        </View>
      </Card>

      <Card>
        <AppText variant="label">Calorie intake trend</AppText>
        {calorieTrend.length ? (
          <>
            <AppText style={styles.big}>{avgCalories} <AppText variant="muted" style={{ fontSize: 14 }}>kcal/day avg · target {calorieTarget}</AppText></AppText>
            <View style={{ marginTop: spacing.lg, alignSelf: 'center' }}>
              <LineChart
                data={calorieTrend}
                referenceValue={calorieTarget}
                color={colors.blue}
                width={width - spacing.xl * 2 - spacing.lg * 2}
              />
            </View>
          </>
        ) : (
          <EmptyState icon="restaurant-outline" title="No meals logged yet" subtitle="Log food in your Diary to see your calorie trend here." />
        )}
      </Card>

      {target ? (
        <Card>
          <AppText variant="label">Goal progress</AppText>
          <View style={styles.goalRow}>
            <AppText variant="muted">{start ? `${start.weightKg} kg` : '—'}</AppText>
            <AppText variant="muted">Target {target} kg</AppText>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${goalPct * 100}%` }]} />
          </View>
          <AppText variant="muted" style={{ marginTop: 6 }}>{Math.round(goalPct * 100)}% of the way there</AppText>
        </Card>
      ) : null}

      <Card>
        <AppText variant="label">Log today's weight</AppText>
        <View style={styles.logRow}>
          <View style={{ flex: 1 }}>
            <Input value={value} onChangeText={setValue} placeholder="e.g. 64.5" keyboardType="decimal-pad" unit="kg" />
          </View>
          <Button title="Save" onPress={addWeight} loading={saving} fullWidth={false} style={{ paddingHorizontal: 22 }} />
        </View>
      </Card>

      <AppText variant="label">History</AppText>
      {sortedDesc.length === 0 && <EmptyState icon="time-outline" title="No entries yet" subtitle="Log your first weight above." />}
      {sortedDesc.map((w) => (
        <View key={w.id} style={styles.histRow}>
          <AppText variant="muted">{new Date(w.logDate).toLocaleDateString()}</AppText>
          <AppText style={{ fontWeight: '700', color: colors.text }}>{w.weightKg} kg</AppText>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { color: colors.textStrong, fontSize: 34, fontWeight: '800', marginVertical: 4 },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, marginBottom: 8 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.blue },
  logRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginTop: 8 },
  histRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomColor: colors.border, borderBottomWidth: 1,
  },
});
