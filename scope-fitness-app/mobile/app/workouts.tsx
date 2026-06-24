import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/Button';
import { EmptyState } from '../src/components/ui/EmptyState';
import { WorkoutsApi, WorkoutProgram, WorkoutLog } from '../src/api/client';
import { colors, levelLabel, goalLabel, spacing } from '../src/theme';

export default function Workouts() {
  const [programs, setPrograms] = useState<WorkoutProgram[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [p, l] = await Promise.all([WorkoutsApi.programs().catch(() => []), WorkoutsApi.myLogs().catch(() => [])]);
    setPrograms(p);
    setLogs(l);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function logWorkout() {
    setSaving(true);
    try {
      await WorkoutsApi.logWorkout({
        durationMinutes: duration ? parseInt(duration, 10) : undefined,
        caloriesBurned: calories ? parseInt(calories, 10) : undefined,
        notes: notes || undefined,
        exercises: [],
      });
      setDuration(''); setCalories(''); setNotes('');
      Alert.alert('Logged', 'Your workout was saved.');
      load();
    } catch {
      Alert.alert('Error', 'Could not log this workout.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <Header title="Workouts" back actions={[{ icon: 'list-outline', onPress: () => router.push('/exercise-library') }]} />

      <AppText variant="label">My programs</AppText>
      {programs.length === 0 && (
        <EmptyState icon="barbell-outline" title="No programs assigned" subtitle="Your coach can assign one, or browse the exercise library." />
      )}
      {programs.map((p) => {
        const isOpen = expanded === p.id;
        return (
          <Card key={p.id}>
            <Pressable style={styles.programHeader} onPress={() => setExpanded(isOpen ? null : p.id)}>
              <View style={{ flex: 1 }}>
                <AppText variant="h3">{p.title}</AppText>
                <AppText variant="muted">
                  {[goalLabel[p.goal ?? ''], levelLabel[p.difficulty ?? '']].filter(Boolean).join(' · ')}
                  {p.days ? ` · ${p.days.length} day(s)` : ''}
                </AppText>
              </View>
              <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} />
            </Pressable>
            {p.description ? <AppText style={{ marginTop: 6 }}>{p.description}</AppText> : null}
            {isOpen && p.days?.map((day: any) => (
              <View key={day.id} style={styles.dayBlock}>
                <AppText style={{ fontWeight: '700' }}>Day {day.dayNumber} · {day.title}</AppText>
                {day.exercises?.map((ex: any) => (
                  <AppText key={ex.id} variant="muted" style={{ marginTop: 4 }}>
                    • {ex.exercise?.name} {ex.sets ? `· ${ex.sets}x${ex.reps ?? ''}` : ''}
                  </AppText>
                ))}
              </View>
            ))}
          </Card>
        );
      })}

      <AppText variant="label">Quick log a workout</AppText>
      <Card style={{ gap: spacing.md }}>
        <Input label="Duration (minutes)" value={duration} onChangeText={setDuration} keyboardType="number-pad" placeholder="45" unit="min" />
        <Input label="Calories burned" value={calories} onChangeText={setCalories} keyboardType="number-pad" placeholder="320" unit="kcal" />
        <Input label="Notes" value={notes} onChangeText={setNotes} placeholder="Leg day, felt strong" />
        <Button title="Log workout" onPress={logWorkout} loading={saving} icon="checkmark-circle-outline" />
      </Card>

      <AppText variant="label">Recent activity</AppText>
      {logs.length === 0 && <EmptyState icon="time-outline" title="No workouts logged yet" />}
      {logs.slice(0, 10).map((l) => (
        <View key={l.id} style={styles.logRow}>
          <View>
            <AppText style={{ fontWeight: '700' }}>{new Date(l.workoutDate).toLocaleDateString()}</AppText>
            {l.notes ? <AppText variant="muted" numberOfLines={1}>{l.notes}</AppText> : null}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            {l.durationMinutes ? <AppText variant="muted">{l.durationMinutes} min</AppText> : null}
            {l.caloriesBurned ? <AppText style={{ color: colors.blue, fontWeight: '700' }}>{l.caloriesBurned} kcal</AppText> : null}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  programHeader: { flexDirection: 'row', alignItems: 'center' },
  dayBlock: { marginTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  logRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomColor: colors.border, borderBottomWidth: 1,
  },
});
