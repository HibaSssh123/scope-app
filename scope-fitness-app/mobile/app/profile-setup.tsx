import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Input } from '../src/components/ui/Input';
import { Chip } from '../src/components/ui/Chip';
import { Button } from '../src/components/Button';
import { ProfilesApi, FitnessGoal, FitnessLevel, Gender } from '../src/api/client';
import { spacing } from '../src/theme';

const GOALS: { value: FitnessGoal; label: string }[] = [
  { value: 'WEIGHT_LOSS', label: 'Lose weight' },
  { value: 'MUSCLE_GAIN', label: 'Gain muscle' },
  { value: 'MAINTENANCE', label: 'Maintain' },
];
const LEVELS: { value: FitnessLevel; label: string }[] = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
];
const GENDERS: { value: Gender; label: string }[] = [
  { value: 'FEMALE', label: 'Female' },
  { value: 'MALE', label: 'Male' },
  { value: 'OTHER', label: 'Other' },
];

export default function EditProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [goal, setGoal] = useState<FitnessGoal>('MAINTENANCE');
  const [level, setLevel] = useState<FitnessLevel>('BEGINNER');
  const [gender, setGender] = useState<Gender>('FEMALE');
  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [currentWeightKg, setCurrentWeightKg] = useState('');
  const [targetWeightKg, setTargetWeightKg] = useState('');
  const [trainingFrequency, setTrainingFrequency] = useState(3);
  const [calorieTarget, setCalorieTarget] = useState('');

  useEffect(() => {
    ProfilesApi.getMine().then((p) => {
      setGoal(p.fitnessGoal);
      setLevel(p.fitnessLevel);
      if (p.gender) setGender(p.gender);
      if (p.age) setAge(String(p.age));
      if (p.heightCm) setHeightCm(String(p.heightCm));
      if (p.currentWeightKg) setCurrentWeightKg(String(p.currentWeightKg));
      if (p.targetWeightKg) setTargetWeightKg(String(p.targetWeightKg));
      setTrainingFrequency(p.trainingFrequency ?? 3);
      if (p.calorieTarget) setCalorieTarget(String(p.calorieTarget));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    try {
      await ProfilesApi.updateMine({
        fitnessGoal: goal,
        fitnessLevel: level,
        gender,
        age: age ? parseInt(age, 10) : undefined,
        heightCm: heightCm ? parseFloat(heightCm) : undefined,
        currentWeightKg: currentWeightKg ? parseFloat(currentWeightKg) : undefined,
        targetWeightKg: targetWeightKg ? parseFloat(targetWeightKg) : undefined,
        trainingFrequency,
        calorieTarget: calorieTarget ? parseInt(calorieTarget, 10) : undefined,
      });
      router.back();
    } catch {
      Alert.alert('Error', 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Screen><AppText variant="muted">Loading…</AppText></Screen>;

  return (
    <Screen>
      <Header title="Edit profile" back />

      <View>
        <AppText variant="label" style={{ marginBottom: spacing.sm }}>Goal</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {GOALS.map((g) => <Chip key={g.value} label={g.label} selected={goal === g.value} onPress={() => setGoal(g.value)} />)}
        </View>
      </View>

      <View>
        <AppText variant="label" style={{ marginBottom: spacing.sm }}>Gender</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {GENDERS.map((g) => <Chip key={g.value} label={g.label} selected={gender === g.value} onPress={() => setGender(g.value)} />)}
        </View>
      </View>

      <Input label="Age" value={age} onChangeText={setAge} keyboardType="number-pad" unit="yrs" />
      <Input label="Height" value={heightCm} onChangeText={setHeightCm} keyboardType="decimal-pad" unit="cm" />
      <Input label="Current weight" value={currentWeightKg} onChangeText={setCurrentWeightKg} keyboardType="decimal-pad" unit="kg" />
      <Input label="Target weight" value={targetWeightKg} onChangeText={setTargetWeightKg} keyboardType="decimal-pad" unit="kg" />
      <Input label="Daily calorie goal" value={calorieTarget} onChangeText={setCalorieTarget} keyboardType="number-pad" unit="kcal" />

      <View>
        <AppText variant="label" style={{ marginBottom: spacing.sm }}>Fitness level</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {LEVELS.map((l) => <Chip key={l.value} label={l.label} selected={level === l.value} onPress={() => setLevel(l.value)} />)}
        </View>
      </View>

      <View>
        <AppText variant="label" style={{ marginBottom: spacing.sm }}>Training days / week</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <Chip key={n} label={String(n)} selected={trainingFrequency === n} onPress={() => setTrainingFrequency(n)} />
          ))}
        </View>
      </View>

      <Button title="Save changes" onPress={save} loading={saving} icon="checkmark-circle-outline" />
    </Screen>
  );
}
