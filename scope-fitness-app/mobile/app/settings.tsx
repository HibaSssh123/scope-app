import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Avatar } from '../src/components/ui/Avatar';
import { Button } from '../src/components/Button';
import { clearSession, getStoredUser, StoredUser } from '../src/api/client';
import { colors, spacing } from '../src/theme';

export default function Settings() {
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => { getStoredUser().then(setUser); }, []);

  async function logout() {
    await clearSession();
    router.replace('/');
  }

  return (
    <Screen>
      <Header title="Settings" back />

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Avatar name={user?.fullName} size={56} />
        <View style={{ flex: 1 }}>
          <AppText variant="h3">{user?.fullName}</AppText>
          <AppText variant="muted">{user?.email}</AppText>
          <AppText variant="tiny" style={{ marginTop: 4 }}>{user?.role}</AppText>
        </View>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="label">About</AppText>
        <Row label="App version" value="1.0.0" />
        <Row label="API" value="NestJS + PostgreSQL + Redis" />
        <Row label="AI engine" value="FastAPI, grounded on real datasets" />
      </Card>

      <Button title="Log out" variant="danger" onPress={logout} icon="log-out-outline" />
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <AppText variant="muted">{label}</AppText>
      <AppText style={{ color: colors.text }}>{value}</AppText>
    </View>
  );
}
