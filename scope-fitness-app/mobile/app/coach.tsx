import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/Button';
import { EmptyState } from '../src/components/ui/EmptyState';
import { CoachesApi, CoachClient } from '../src/api/client';
import { colors, goalLabel, levelLabel, spacing } from '../src/theme';

export default function Coach() {
  const [clients, setClients] = useState<any[]>([]);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [overview, setOverview] = useState<any>(null);
  const [feedback, setFeedback] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try { setClients(await CoachesApi.clients()); setError(false); }
    catch { setError(true); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function toggle(clientId: string) {
    if (expanded === clientId) { setExpanded(null); setOverview(null); return; }
    setExpanded(clientId);
    try { setOverview(await CoachesApi.clientOverview(clientId)); } catch { setOverview(null); }
  }

  async function sendFeedback(clientId: string) {
    if (!feedback.trim()) return;
    setSending(true);
    try {
      await CoachesApi.sendFeedback(clientId, feedback.trim());
      setFeedback('');
      Alert.alert('Sent', 'Feedback delivered to your client.');
    } catch {
      Alert.alert('Error', 'Could not send feedback.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen>
      <Header title="My clients" back />

      {error && <EmptyState icon="lock-closed-outline" title="Coach access only" subtitle="Log in as coach@scopefitness.app to use this view." />}
      {!error && clients.length === 0 && <EmptyState icon="people-outline" title="No clients assigned yet" />}

      {clients.map((c) => {
        const client = c.client ?? c;
        const isOpen = expanded === client.id;
        return (
          <Card key={client.id}>
            <Pressable style={styles.row} onPress={() => toggle(client.id)}>
              <View style={{ flex: 1 }}>
                <AppText style={{ fontWeight: '700', fontSize: 17 }}>{client.fullName || client.email}</AppText>
                <AppText variant="muted">{client.email}</AppText>
                {client.profile && (
                  <AppText variant="muted" style={{ marginTop: 6 }}>
                    {[goalLabel[client.profile.fitnessGoal], levelLabel[client.profile.fitnessLevel]].filter(Boolean).join(' · ')}
                    {client.profile.currentWeightKg ? ` · ${client.profile.currentWeightKg}kg` : ''}
                  </AppText>
                )}
              </View>
              <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} />
            </Pressable>

            {isOpen && overview && (
              <View style={styles.overview}>
                <AppText variant="label">Recent weights</AppText>
                {(overview.weights || []).slice(0, 5).map((w: any) => (
                  <AppText key={w.id} variant="muted">{new Date(w.logDate).toLocaleDateString()} · {w.weightKg} kg</AppText>
                ))}
                <AppText variant="label" style={{ marginTop: spacing.sm }}>Recent workouts</AppText>
                {(overview.workouts || []).slice(0, 5).map((w: any) => (
                  <AppText key={w.id} variant="muted">{new Date(w.workoutDate).toLocaleDateString()} · {w.durationMinutes ?? '—'} min</AppText>
                ))}
                <AppText variant="label" style={{ marginTop: spacing.sm }}>Send feedback</AppText>
                <Input value={feedback} onChangeText={setFeedback} placeholder="Great progress this week, keep it up!" />
                <Button title="Send" onPress={() => sendFeedback(client.id)} loading={sending} style={{ marginTop: spacing.sm }} />
              </View>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  overview: { marginTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md, gap: 4 },
});
