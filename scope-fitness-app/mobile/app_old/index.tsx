import { router } from 'expo-router';
import { Screen, Card } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';

export default function Welcome() {
  return <Screen>
    <Card>
      <AppText variant="title">Scope Fitness</AppText>
      <AppText variant="muted">Smart fitness app with coach follow-up, AI assistant, workouts, nutrition and progress tracking.</AppText>
    </Card>
    <Button title="Login" onPress={() => router.push('/login')} />
    <Button title="Create account" onPress={() => router.push('/register')} />
  </Screen>;
}
