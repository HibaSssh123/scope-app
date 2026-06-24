import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Input } from '../src/components/ui/Input';
import { Chip } from '../src/components/ui/Chip';
import { ChoiceCard } from '../src/components/ui/ChoiceCard';
import { AuthApi, ProfilesApi, saveSession, FitnessGoal, FitnessLevel, Gender } from '../src/api/client';
import { colors, spacing } from '../src/theme';

const STEPS = ['Goal', 'You', 'Account'];

const GOALS: { value: FitnessGoal; label: string; description: string; icon: any }[] = [
  { value: 'WEIGHT_LOSS', label: 'Lose weight', description: 'Burn fat with a calorie deficit', icon: 'trending-down-outline' },
  { value: 'MUSCLE_GAIN', label: 'Gain muscle', description: 'Build strength and size', icon: 'barbell-outline' },
  { value: 'MAINTENANCE', label: 'Maintain', description: 'Stay consistent and healthy', icon: 'pulse-outline' },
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

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<FitnessGoal>('WEIGHT_LOSS');
  const [gender, setGender] = useState<Gender>('FEMALE');
  const [level, setLevel] = useState<FitnessLevel>('BEGINNER');
  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [currentWeightKg, setCurrentWeightKg] = useState('');
  const [targetWeightKg, setTargetWeightKg] = useState('');
  const [trainingFrequency, setTrainingFrequency] = useState(3);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function next() {
    if (step === 2) return submit();
    setStep((s) => s + 1);
  }
  function back() {
    if (step === 0) return router.back();
    setStep((s) => s - 1);
  }

  async function submit() {
    if (!fullName.trim() || !email.trim() || !password) {
      return Alert.alert('Missing info', 'Fill in your name, email and password.');
    }
    setSubmitting(true);
    try {
      const { accessToken, user } = await AuthApi.register(fullName.trim(), email.trim(), password);
      await saveSession(accessToken, user);
      await ProfilesApi.updateMine({
        fitnessGoal: goal,
        fitnessLevel: level,
        gender,
        age: age ? parseInt(age, 10) : undefined,
        heightCm: heightCm ? parseFloat(heightCm) : undefined,
        currentWeightKg: currentWeightKg ? parseFloat(currentWeightKg) : undefined,
        targetWeightKg: targetWeightKg ? parseFloat(targetWeightKg) : undefined,
        trainingFrequency,
      });
      router.replace('/(tabs)');
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 409) {
        Alert.alert('Could not create account', 'That email is already registered. Try logging in instead.');
      } else if (status === 400) {
        Alert.alert('Could not create account', e?.response?.data?.message || 'Check your details and try again.');
      } else if (e?.code === 'ECONNABORTED' || !e?.response) {
        Alert.alert('Could not create account', 'Could not reach the server. Check your connection and try again.');
      } else {
        Alert.alert('Could not create account', 'Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable onPress={back} hitSlop={10}><Ionicons name="chevron-back" size={24} color={colors.text} /></Pressable>
        <View style={styles.milestoneRow}>
          {STEPS.map((label, i) => (
            <View key={label} style={styles.milestone}>
              <View style={[styles.milestoneDot, i <= step && styles.milestoneDotActive]}>
                {i < step ? <Ionicons name="checkmark" size={12} color={colors.onPrimary} /> : <AppText style={styles.milestoneNum}>{i + 1}</AppText>}
              </View>
              <AppText variant="tiny" style={i === step ? { color: colors.primary } : undefined}>{label}</AppText>
              {i < STEPS.length - 1 && <View style={[styles.milestoneLine, i < step && styles.milestoneLineActive]} />}
            </View>
          ))}
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {step === 0 && (
          <View style={{ gap: spacing.md }}>
            <AppText variant="title">What's your goal?</AppText>
            <AppText variant="muted">We'll tailor your calorie and macro targets around it.</AppText>
            {GOALS.map((g) => (
              <ChoiceCard key={g.value} icon={g.icon} label={g.label} description={g.description} selected={goal === g.value} onPress={() => setGoal(g.value)} />
            ))}
          </View>
        )}

        {step === 1 && (
          <View style={{ gap: spacing.lg }}>
            <AppText variant="title">Tell us about you</AppText>
            <AppText variant="muted">This helps us personalize your plan.</AppText>

            <View>
              <AppText variant="label" style={{ marginBottom: spacing.sm }}>Gender</AppText>
              <View style={styles.chipRow}>
                {GENDERS.map((g) => <Chip key={g.value} label={g.label} selected={gender === g.value} onPress={() => setGender(g.value)} />)}
              </View>
            </View>

            <Input label="Age" value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="22" unit="yrs" />
            <Input label="Height" value={heightCm} onChangeText={setHeightCm} keyboardType="decimal-pad" placeholder="168" unit="cm" />
            <Input label="Current weight" value={currentWeightKg} onChangeText={setCurrentWeightKg} keyboardType="decimal-pad" placeholder="65" unit="kg" />
            <Input label="Target weight" value={targetWeightKg} onChangeText={setTargetWeightKg} keyboardType="decimal-pad" placeholder="60" unit="kg" />

            <View>
              <AppText variant="label" style={{ marginBottom: spacing.sm }}>Fitness level</AppText>
              <View style={styles.chipRow}>
                {LEVELS.map((l) => <Chip key={l.value} label={l.label} selected={level === l.value} onPress={() => setLevel(l.value)} />)}
              </View>
            </View>

            <View>
              <AppText variant="label" style={{ marginBottom: spacing.sm }}>Training days / week</AppText>
              <View style={styles.chipRow}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <Chip key={n} label={String(n)} selected={trainingFrequency === n} onPress={() => setTrainingFrequency(n)} />
                ))}
              </View>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={{ gap: spacing.md }}>
            <AppText variant="title">Create your account</AppText>
            <AppText variant="muted">Last step — let's save your plan.</AppText>
            <Input label="Full name" value={fullName} onChangeText={setFullName} placeholder="Your full name" icon="person-outline" />
            <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" icon="mail-outline" autoCapitalize="none" keyboardType="email-address" />
            <Input label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" icon="lock-closed-outline" isPassword />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button title={step === 2 ? 'Create account' : 'Next'} onPress={next} variant="blue" loading={submitting} icon={step === 2 ? 'checkmark-circle-outline' : 'arrow-forward'} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.md },
  milestoneRow: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  milestone: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  milestoneDot: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: colors.cardAlt,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border,
  },
  milestoneDotActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  milestoneNum: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  milestoneLine: { width: 20, height: 2, backgroundColor: colors.border, marginHorizontal: 4 },
  milestoneLineActive: { backgroundColor: colors.primary },
  content: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  footer: { padding: spacing.xl, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
});
