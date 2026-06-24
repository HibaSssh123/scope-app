import { Alert } from 'react-native';
import { router } from 'expo-router';
import { api } from '../src/api/client';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';

export default function ProfileSetup() {
  async function save() {
    try {
      await api.put('/profiles/me', { age: 22, gender: 'FEMALE', heightCm: 168, currentWeightKg: 65, targetWeightKg: 60, fitnessGoal: 'WEIGHT_LOSS', fitnessLevel: 'BEGINNER', trainingFrequency: 4 });
      router.replace('/home');
    } catch (e) { Alert.alert('Error', 'Could not save profile.'); }
  }
  return <Screen><Card><AppText variant="title">Profile setup</AppText><AppText variant="muted">This demo saves a sample fitness profile. You can extend this screen with real inputs.</AppText></Card><Button title="Save sample profile" onPress={save} /></Screen>;
}
