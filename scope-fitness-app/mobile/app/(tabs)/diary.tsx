import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../src/components/Screen';
import { AppText } from '../../src/components/AppText';
import { MacroBar } from '../../src/components/ui/MacroBar';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { NutritionApi, ProfilesApi, MealLog, MealType, NutritionSummary } from '../../src/api/client';
import { colors, macroColor, mealTypeIcon, mealTypeLabel, spacing } from '../../src/theme';
import { isToday, macroTargets } from '../../src/utils/nutrition';

const MEAL_ORDER: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

export default function Diary() {
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [summary, setSummary] = useState<NutritionSummary | null>(null);
  const [targets, setTargets] = useState(macroTargets(null));
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [m, s, p] = await Promise.all([
      NutritionApi.myMeals().catch(() => []),
      NutritionApi.summary().catch(() => null),
      ProfilesApi.getMine().catch(() => null),
    ]);
    setMeals(m);
    setSummary(s);
    setTargets(macroTargets(p));
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const todayMeals = meals.filter((m) => isToday(m.logDate));
  const byType = (type: MealType) => todayMeals.filter((m) => m.mealType === type);
  const subtotal = (list: MealLog[]) => list.reduce((acc, m) => acc + m.items.reduce((a, i) => a + (i.calories || 0), 0), 0);

  const food = summary?.totals.calories ?? 0;
  const pct = targets.calories > 0 ? Math.min(1, food / targets.calories) : 0;

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.primary} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
    >
      <View style={styles.headerRow}>
        <View>
          <AppText variant="muted">Today</AppText>
          <AppText variant="title">Diary</AppText>
        </View>
        <Pressable style={styles.iconBtn} onPress={() => router.push('/food-search?mealType=SNACK')}>
          <Ionicons name="search" size={20} color={colors.text} />
        </Pressable>
      </View>

      <Card>
        <View style={styles.summaryRow}>
          <View>
            <AppText variant="label">Calories</AppText>
            <AppText style={styles.bigNumber}>{Math.round(food)} <AppText variant="muted" style={{ fontSize: 14 }}>/ {targets.calories}</AppText></AppText>
          </View>
          <AppText style={{ color: colors.primary, fontWeight: '800', fontSize: 18 }}>{Math.round(pct * 100)}%</AppText>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct * 100}%` }]} />
        </View>
        <View style={styles.macroRow}>
          <MacroBar label="Protein" value={summary?.totals.protein ?? 0} target={targets.protein} color={macroColor.protein} />
          <MacroBar label="Carbs" value={summary?.totals.carbs ?? 0} target={targets.carbs} color={macroColor.carbs} />
          <MacroBar label="Fat" value={summary?.totals.fat ?? 0} target={targets.fat} color={macroColor.fat} />
        </View>
      </Card>

      {MEAL_ORDER.map((type) => {
        const list = byType(type);
        const items = list.flatMap((m) => m.items.map((i) => ({ ...i, mealId: m.id })));
        const total = subtotal(list);
        return (
          <Card key={type}>
            <View style={styles.mealHeader}>
              <View style={styles.mealTitleRow}>
                <Ionicons name={mealTypeIcon[type] as any} size={18} color={colors.muted} />
                <AppText variant="h3">{mealTypeLabel[type]}</AppText>
              </View>
              <AppText variant="muted">{Math.round(total)} kcal</AppText>
            </View>

            {items.length === 0 ? (
              <AppText variant="muted" style={{ marginTop: 4 }}>No items logged yet.</AppText>
            ) : (
              items.map((i) => (
                <View key={i.id} style={styles.foodRow}>
                  <View style={{ flex: 1 }}>
                    <AppText numberOfLines={1}>{i.food.name}</AppText>
                    <AppText variant="tiny">x{i.quantity} {i.food.servingUnit}</AppText>
                  </View>
                  <AppText variant="muted">{Math.round(i.calories || 0)} kcal</AppText>
                </View>
              ))
            )}

            <Pressable style={styles.addRow} onPress={() => router.push(`/food-search?mealType=${type}`)}>
              <Ionicons name="add-circle" size={18} color={colors.primary} />
              <AppText style={{ color: colors.primary, fontWeight: '700' }}>ADD FOOD</AppText>
            </Pressable>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  bigNumber: { color: colors.textStrong, fontSize: 24, fontWeight: '800', marginTop: 2 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden', marginVertical: spacing.md },
  fill: { height: '100%', backgroundColor: colors.primary },
  macroRow: { flexDirection: 'row', gap: spacing.lg },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mealTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  foodRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 8,
  },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md },
});
