import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { api } from '../src/api/client';

export default function Home() {
  const [data, setData] = useState<any>(null);
  async function load() {
    try { const res = await api.get('/dashboard/me'); setData(res.data); } catch (e) { Alert.alert('API error', 'Start backend and check EXPO_PUBLIC_API_URL.'); }
  }
  useEffect(() => { load(); }, []);
  return <Screen>
    <Card><AppText variant="title">Dashboard</AppText><AppText variant="muted">Your personal summary with cached backend data.</AppText></Card>
    <Button title="Reload" onPress={load} />
    <Card><AppText>{JSON.stringify(data, null, 2)}</AppText></Card>
  </Screen>;
}
