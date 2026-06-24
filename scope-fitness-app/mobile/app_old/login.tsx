import { useState } from 'react';
import { Alert, TextInput, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { api, saveToken } from '../src/api/client';
import { Button } from '../src/components/Button';
import { AppText } from '../src/components/AppText';
import { Screen } from '../src/components/Screen';
import { colors } from '../src/theme';

export default function Login() {
  const [email, setEmail] = useState('user@scopefitness.app');
  const [password, setPassword] = useState('User123!');
  async function submit() {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      await saveToken(data.accessToken);
      router.replace('/home');
    } catch (e) { Alert.alert('Login failed', 'Check API URL and credentials.'); }
  }
  return <Screen>
    <AppText variant="title">Login</AppText>
    <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="email-address" />
    <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.muted} secureTextEntry />
    <Button title="Login" onPress={submit} />
  </Screen>;
}
const styles = StyleSheet.create({ input: { color: colors.text, backgroundColor: colors.card, padding: 14, borderRadius: 12, borderColor: colors.border, borderWidth: 1 } });
