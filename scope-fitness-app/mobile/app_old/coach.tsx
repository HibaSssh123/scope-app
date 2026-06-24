import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { api } from '../src/api/client';

export default function Coach() {
  const [data, setData] = useState<any>(null);
  async function load() {
    try { const res = await api.get('/coaches/clients'); setData(res.data); } catch (e) { Alert.alert('API error', 'Start backend and check EXPO_PUBLIC_API_URL.'); }
  }
  useEffect(() => { load(); }, []);
  return <Screen>
    <Card><AppText variant="title">Coach dashboard</AppText><AppText variant="muted">Assigned clients and feedback system.</AppText></Card>
    <Button title="Reload" onPress={load} />
    <Card><AppText>{JSON.stringify(data, null, 2)}</AppText></Card>
  </Screen>;
}
