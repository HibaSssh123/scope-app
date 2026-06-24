import { router } from 'expo-router';
import { clearToken } from '../src/api/client';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
export default function Settings() {
  async function logout() { await clearToken(); router.replace('/'); }
  return <Screen><Card><AppText variant="title">Settings</AppText><AppText variant="muted">Profile, account and logout.</AppText></Card><Button title="Logout" onPress={logout} /></Screen>;
}
