import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Chip } from '../src/components/ui/Chip';
import { EmptyState } from '../src/components/ui/EmptyState';
import { NutritionApi, Food, MealLog, MealType } from '../src/api/client';
import { colors, mealTypeLabel, radius, spacing } from '../src/theme';

type Tab = 'search' | 'recent';

export default function FoodSearch() {
  const params = useLocalSearchParams<{ mealType?: string }>();
  const mealType = (params.mealType as MealType) || 'SNACK';

  const [tab, setTab] = useState<Tab>('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [recent, setRecent] = useState<Food[]>([]);
  const [searching, setSearching] = useState(false);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [addingId, setAddingId] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    NutritionApi.myMeals().then((meals: MealLog[]) => {
      const seen = new Map<string, Food>();
      meals.forEach((m) => m.items.forEach((i) => { if (!seen.has(i.food.id)) seen.set(i.food.id, i.food); }));
      setRecent(Array.from(seen.values()).slice(0, 25));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) { setResults([]); return; }
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await NutritionApi.listFoods(query.trim());
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  const list = tab === 'search' ? results : recent;

  async function addFood(food: Food) {
    const q = parseFloat(qty[food.id] || '1') || 1;
    setAddingId(food.id);
    try {
      await NutritionApi.logMeal(mealType, [{ foodId: food.id, quantity: q }]);
      Alert.alert('Added', `${food.name} added to ${mealTypeLabel[mealType]}.`);
      router.back();
    } catch {
      Alert.alert('Could not add', 'Please try again.');
    } finally {
      setAddingId(null);
    }
  }

  return (
    <Screen scroll={false}>
      <Header title="Add food" subtitle={`To ${mealTypeLabel[mealType]}`} back />

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={colors.muted} style={{ marginLeft: 12 }} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={(t) => { setQuery(t); setTab('search'); }}
          placeholder="Search 8,000+ foods (e.g. yogurt)"
          placeholderTextColor={colors.muted}
          autoFocus
          returnKeyType="search"
        />
        {searching && <ActivityIndicator color={colors.primary} style={{ marginRight: 12 }} />}
      </View>

      <View style={styles.captureRow}>
        <CaptureTile icon="barcode-outline" label="Barcode scan" onPress={() => router.push(`/barcode-scan?mealType=${mealType}`)} />
        <CaptureTile icon="mic-outline" label="Voice log" soon onPress={() => Alert.alert('Coming soon', "Voice log isn't available yet — search by name for now.")} />
      </View>

      <View style={styles.tabsRow}>
        <Chip label="Search results" selected={tab === 'search'} onPress={() => setTab('search')} />
        <Chip label="Recent" selected={tab === 'recent'} onPress={() => setTab('recent')} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        {list.length === 0 ? (
          <EmptyState
            icon={tab === 'search' ? 'search-outline' : 'time-outline'}
            title={tab === 'search' ? (query.trim() ? 'No foods matched' : 'Search for a food') : 'Nothing logged yet'}
            subtitle={tab === 'search' ? 'Try a simpler or different term.' : 'Foods you log will show up here for quick re-adding.'}
          />
        ) : (
          list.map((food) => (
            <Card key={food.id} style={styles.foodCard}>
              <View style={{ flex: 1 }}>
                <View style={styles.foodTitleRow}>
                  <Ionicons name="checkmark-circle" size={15} color={colors.primary} />
                  <AppText numberOfLines={1} style={{ fontWeight: '700', flex: 1 }}>{food.name}</AppText>
                </View>
                <AppText variant="muted" style={{ marginTop: 2 }}>
                  {food.calories} kcal · per {food.servingSize ?? 1} {food.servingUnit}
                </AppText>
                <View style={styles.macroChips}>
                  <MacroChip label={`P ${Math.round(food.protein)}g`} color={colors.protein} />
                  <MacroChip label={`C ${Math.round(food.carbs)}g`} color={colors.carbs} />
                  <MacroChip label={`F ${Math.round(food.fat)}g`} color={colors.fat} />
                </View>
              </View>
              <View style={styles.addCol}>
                <TextInput
                  style={styles.qtyInput}
                  value={qty[food.id] ?? '1'}
                  onChangeText={(t) => setQty((q) => ({ ...q, [food.id]: t }))}
                  keyboardType="decimal-pad"
                />
                <Pressable style={styles.addBtn} onPress={() => addFood(food)} disabled={addingId === food.id}>
                  {addingId === food.id ? <ActivityIndicator color={colors.onPrimary} size="small" /> : <Ionicons name="add" size={20} color={colors.onPrimary} />}
                </Pressable>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

function CaptureTile({ icon, label, onPress, soon }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; soon?: boolean }) {
  return (
    <Pressable style={styles.captureTile} onPress={onPress}>
      <Ionicons name={icon} size={20} color={colors.muted} />
      <AppText variant="tiny">{label}</AppText>
      {soon && <View style={styles.soonTag}><AppText style={{ color: colors.muted, fontSize: 9, fontWeight: '700' }}>SOON</AppText></View>}
    </Pressable>
  );
}

function MacroChip({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.macroChip, { borderColor: color }]}>
      <AppText style={{ color, fontSize: 11, fontWeight: '700' }}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderColor: colors.border, borderWidth: 1, borderRadius: radius.md,
  },
  searchInput: { flex: 1, color: colors.text, paddingVertical: 12, paddingHorizontal: 10, fontSize: 15 },
  captureRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  captureTile: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center',
    backgroundColor: colors.cardAlt, borderRadius: radius.md, paddingVertical: 10,
    borderWidth: 1, borderColor: colors.border, position: 'relative',
  },
  soonTag: { position: 'absolute', top: -6, right: 6, backgroundColor: colors.bgElevated, borderRadius: 4, paddingHorizontal: 4 },
  tabsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, marginBottom: spacing.md },
  foodCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  foodTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  macroChips: { flexDirection: 'row', gap: 6, marginTop: 8 },
  macroChip: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 },
  addCol: { alignItems: 'center', gap: 6 },
  qtyInput: {
    width: 44, color: colors.text, backgroundColor: colors.cardAlt, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border, textAlign: 'center', paddingVertical: 4,
  },
  addBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
