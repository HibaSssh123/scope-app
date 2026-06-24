import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../AppText';
import { colors, spacing } from '../../theme';

export function EmptyState({ icon = 'document-text-outline', title, subtitle }: { icon?: keyof typeof Ionicons.glyphMap; title: string; subtitle?: string }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={26} color={colors.muted} />
      </View>
      <AppText variant="h3" style={{ textAlign: 'center' }}>{title}</AppText>
      {subtitle ? <AppText variant="muted" style={{ textAlign: 'center' }}>{subtitle}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  iconCircle: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: colors.cardAlt,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs,
  },
});
