import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { colors, spacing } from '../src/theme';

export default function Welcome() {
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <Ionicons name="barbell" size={36} color={colors.primary} />
        </View>
        <AppText variant="title" style={{ textAlign: 'center', fontSize: 34 }}>Scope Fitness</AppText>
        <AppText variant="muted" style={{ textAlign: 'center', marginTop: spacing.sm }}>
          Track nutrition, train smarter, and chat with your AI coach — backed by real coach follow-up.
        </AppText>
      </View>

      <View style={styles.features}>
        <Feature icon="restaurant-outline" text="8,000+ foods with real macros" />
        <Feature icon="barbell-outline" text="420 exercises across every muscle group" />
        <Feature icon="sparkles-outline" text="AI coach grounded on your data" />
      </View>

      <View style={styles.actions}>
        <Button title="Get started" variant="blue" onPress={() => router.push('/onboarding')} icon="arrow-forward" />
        <Button title="I already have an account" variant="secondary" onPress={() => router.push('/login')} />
      </View>
    </SafeAreaView>
  );
}

function Feature({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIcon}><Ionicons name={icon} size={16} color={colors.primary} /></View>
      <AppText variant="muted" style={{ flex: 1 }}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: spacing.xl, justifyContent: 'space-between' },
  hero: { alignItems: 'center', marginTop: spacing.xxxl },
  logo: {
    width: 76, height: 76, borderRadius: 38, backgroundColor: colors.primaryDim,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg,
  },
  features: { gap: spacing.md },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  featureIcon: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.card,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border,
  },
  actions: { gap: spacing.md },
});
