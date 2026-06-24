import { useEffect, useState } from 'react';
import { Alert, TextInput, StyleSheet, View, Pressable, ActivityIndicator } from 'react-native';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { api } from '../src/api/client';
import { colors } from '../src/theme';

type Food = { id: string; name: string; calories: number; protein: number; carbs: number; fat: number; servingUnit: string };
type Summary = { date: string; mealsCount: number; totals: { calories: number; protein: number; carbs: number; fat: number } };

export default function Nutrition() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [searching, setSearching] = useState(false);

  async function loadSummary() {
    try {
      const res = await api.get('/nutrition/summary/me');
      setSummary(res.data);
    } catch {
      Alert.alert('API error', 'Start the backend and check EXPO_PUBLIC_API_URL.');
    }
  }

  async function search() {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await api.get('/nutrition/foods', { params: { search: query.trim() } });
      setResults(res.data);
    } catch {
      Alert.alert('Search failed', 'Could not search foods.');
    } finally {
      setSearching(false);
    }
  }

  async function logFood(food: Food) {
    try {
      await api.post('/nutrition/meals', {
        mealType: 'SNACK',
        items: [{ foodId: food.id, quantity: 1 }],
      });
      Alert.alert('Logged', `${food.name} added to today.`);
      loadSummary();
    } catch {
      Alert.alert('Log failed', 'Could not log this food.');
    }
  }

  useEffect(() => { loadSummary(); }, []);

  return (
    <Screen>
      <Card>
        <AppText variant="title">Nutrition</AppText>
        <AppText variant="muted">Search 8,000+ foods and log your meals.</AppText>
      </Card>

      <Card>
        <AppText variant="muted">Today</AppText>
        {summary ? (
          <View style={{ marginTop: 6 }}>
            <AppText style={{ fontSize: 22, fontWeight: '800' }}>
              {Math.round(summary.totals.calories)} kcal
            </AppText>
            <AppText variant="muted">
              P {Math.round(summary.totals.protein)}g · C {Math.round(summary.totals.carbs)}g · F {Math.round(summary.totals.fat)}g · {summary.mealsCount} meal(s)
            </AppText>
          </View>
        ) : (
          <AppText variant="muted">Loading…</AppText>
        )}
      </Card>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search a food (e.g. yogurt)"
          placeholderTextColor={colors.muted}
          onSubmitEditing={search}
          returnKeyType="search"
        />
        <Button title="Search" onPress={search} />
      </View>

      {searching && <ActivityIndicator color={colors.primary} />}

      {results.map((food) => (
        <Pressable key={food.id} onPress={() => logFood(food)}>
          <Card>
            <AppText style={{ fontWeight: '700' }}>{food.name}</AppText>
            <AppText variant="muted">
              {food.calories} kcal · P {food.protein} · C {food.carbs} · F {food.fat} (per {food.servingUnit})
            </AppText>
            <AppText style={{ color: colors.primary, marginTop: 6 }}>Tap to log +</AppText>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchRow: { gap: 10 },
  input: {
    color: colors.text, backgroundColor: colors.card, padding: 14,
    borderRadius: 12, borderColor: colors.border, borderWidth: 1,
  },
});
