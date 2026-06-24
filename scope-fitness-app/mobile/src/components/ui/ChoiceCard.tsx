import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../AppText';
import { colors, radius, spacing } from '../../theme';

export function ChoiceCard({ label, description, selected, onPress, icon }: {
  label: string; description?: string; selected?: boolean; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable style={[styles.card, selected && styles.cardSelected]} onPress={onPress}>
      {icon && (
        <View style={[styles.iconWrap, selected && { backgroundColor: colors.primaryDim }]}>
          <Ionicons name={icon} size={20} color={selected ? colors.primary : colors.muted} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <AppText style={{ fontWeight: '700' }}>{label}</AppText>
        {description ? <AppText variant="muted">{description}</AppText> : null}
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.lg,
  },
  cardSelected: { borderColor: colors.primary, backgroundColor: colors.primaryDim },
  iconWrap: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.cardAlt,
    alignItems: 'center', justifyContent: 'center',
  },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.borderLight,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.primary },
});
