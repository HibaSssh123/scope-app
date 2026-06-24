import { useState } from 'react';
import { Alert, TextInput, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { api, saveToken } from '../src/api/client';
import { Button } from '../src/components/Button';
import { AppText } from '../src/components/AppText';
import { Screen } from '../src/components/Screen';
import { colors } from '../src/theme';

export default function Register() {
  const [fullName, setFullName] = useState('Ranya Safine');
  const [email, setEmail] = useState('ranya@example.com');
  const [password, setPassword] = useState('Password123!');
  async function submit() {
    try {
      const { data } = await api.post('/auth/register', { fullName, email, password });
      await saveToken(data.accessToken);
      router.replace('/profile-setup');
    } catch (e) { Alert.alert('Register failed', 'Email may already be used.'); }
  }
  return <Screen>
    <AppText variant="title">Create account</AppText>
    <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="Full name" placeholderTextColor={colors.muted} />
    <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="email-address" />
    <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.muted} secureTextEntry />
    <Button title="Register" onPress={submit} />
  </Screen>;
}
const styles = StyleSheet.create({ input: { color: colors.text, backgroundColor: colors.card, padding: 14, borderRadius: 12, borderColor: colors.border, borderWidth: 1 } });
