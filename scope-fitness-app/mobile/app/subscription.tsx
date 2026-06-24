import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Button } from '../src/components/Button';
import { SubscriptionsApi } from '../src/api/client';
import { colors, spacing } from '../src/theme';

const BENEFITS = ['Unlimited AI coach chat', 'Personal coach follow-up', 'Advanced progress analytics', 'Premium workout plans'];

export default function Subscription() {
  const [sub, setSub] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setSub(await SubscriptionsApi.status()); } catch { /* ignore */ }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function act(fn: () => Promise<any>, ok: string) {
    setBusy(true);
    try { await fn(); Alert.alert('Done', ok); await load(); }
    catch { Alert.alert('Error', 'Action failed.'); }
    finally { setBusy(false); }
  }

  const status = sub?.status || 'FREE';
  const isPremium = status === 'PREMIUM' || status === 'TRIAL';

  return (
    <Screen>
      <Header title="Premium" back />

      <Card style={{ alignItems: 'center' }}>
        <View style={styles_iconWrap}>
          <Ionicons name="star" size={28} color={colors.primary} />
        </View>
        <AppText variant="label">Current plan</AppText>
        <AppText style={{ color: colors.primary, fontSize: 26, fontWeight: '800', marginTop: 4 }}>{status}</AppText>
        {sub?.trialEndsAt && <AppText variant="muted">Trial ends {new Date(sub.trialEndsAt).toLocaleDateString()}</AppText>}
        {sub?.endsAt && <AppText variant="muted">Renews/ends {new Date(sub.endsAt).toLocaleDateString()}</AppText>}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="h3">Premium benefits</AppText>
        {BENEFITS.map((b) => (
          <View key={b} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 }}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <AppText>{b}</AppText>
          </View>
        ))}
      </Card>

      {!isPremium && (
        <View style={{ gap: spacing.md }}>
          <Button title="Start 3-day free trial" variant="blue" onPress={() => act(SubscriptionsApi.startTrial, 'Trial started.')} loading={busy} />
          <Button title="Go Premium (simulated)" onPress={() => act(SubscriptionsApi.subscribe, 'You are now Premium.')} loading={busy} />
        </View>
      )}
      {isPremium && (
        <Button title="Cancel subscription" variant="danger" onPress={() => act(SubscriptionsApi.cancel, 'Subscription cancelled.')} loading={busy} />
      )}
    </Screen>
  );
}

const styles_iconWrap = {
  width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primaryDim,
  alignItems: 'center' as const, justifyContent: 'center' as const, marginBottom: spacing.sm,
};
