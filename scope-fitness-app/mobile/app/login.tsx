import { useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';
import { AuthApi, saveSession } from '../src/api/client';
import { Button } from '../src/components/Button';
import { AppText } from '../src/components/AppText';
import { Screen } from '../src/components/Screen';
import { Header } from '../src/components/ui/Header';
import { Input } from '../src/components/ui/Input';
import { spacing } from '../src/theme';

export default function Login() {
  const [email, setEmail] = useState('user@scopefitness.app');
  const [password, setPassword] = useState('User123!');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      const { accessToken, user } = await AuthApi.login(email.trim(), password);
      await saveSession(accessToken, user);
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Login failed', 'Check your email/password and that the API is reachable.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Header title="Welcome back" subtitle="Log in to continue" back />
      <View style={{ gap: spacing.md }}>
        <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" icon="mail-outline" autoCapitalize="none" keyboardType="email-address" />
        <Input label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" icon="lock-closed-outline" isPassword />
      </View>
      <Button title="Log in" onPress={submit} variant="blue" loading={loading} />
      <AppText variant="muted" style={{ textAlign: 'center' }}>
        Demo accounts: user@scopefitness.app / coach@scopefitness.app / admin@scopefitness.app — password pattern Role123!
      </AppText>
      <Button title="Create a new account instead" variant="ghost" onPress={() => router.push('/onboarding')} />
    </Screen>
  );
}
