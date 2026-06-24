import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Chip } from '../src/components/ui/Chip';
import { EmptyState } from '../src/components/ui/EmptyState';
import { WorkoutsApi, Exercise } from '../src/api/client';
import { colors, radius, spacing } from '../src/theme';

export default function ExerciseLibrary() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  useEffect(() => { WorkoutsApi.exercises().then(setExercises).catch(() => {}); }, []);

  const categories = useMemo(() => Array.from(new Set(exercises.map((e) => e.category))).sort(), [exercises]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return exercises.filter((x) => {
      const matchesTerm = !term
        || x.name.toLowerCase().includes(term)
        || (x.targetMuscles || []).some((m) => m.toLowerCase().includes(term))
        || (x.equipment || '').toLowerCase().includes(term);
      const matchesCategory = !category || x.category === category;
      return matchesTerm && matchesCategory;
    }).slice(0, 60);
  }, [q, category, exercises]);

  return (
    <Screen scroll={false}>
      <Header title="Exercise library" subtitle={`${exercises.length} exercises`} back />

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={colors.muted} style={{ marginLeft: 12 }} />
        <TextInput
          style={styles.searchInput}
          value={q}
          onChangeText={setQ}
          placeholder="Search by name, muscle, or equipment"
          placeholderTextColor={colors.muted}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: spacing.md }} contentContainerStyle={{ gap: spacing.sm }}>
        <Chip label="All" selected={!category} onPress={() => setCategory(null)} />
        {categories.map((c) => (
          <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 && <EmptyState icon="barbell-outline" title="No matches" subtitle="Try a different search or category." />}
        {filtered.map((x) => (
          <Card key={x.id} style={styles.exRow}>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontWeight: '700' }}>{x.name}</AppText>
              <AppText variant="muted" style={{ fontSize: 12, marginTop: 2 }}>
                {(x.targetMuscles || []).join(', ') || x.category}{x.equipment ? ` · ${x.equipment}` : ''}
              </AppText>
            </View>
            <View style={styles.badge}><AppText style={{ fontSize: 11, color: colors.primary }}>{x.category}</AppText></View>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderColor: colors.border, borderWidth: 1, borderRadius: radius.md,
  },
  searchInput: { flex: 1, color: colors.text, paddingVertical: 12, paddingHorizontal: 10, fontSize: 15 },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { borderColor: colors.primary, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
});
