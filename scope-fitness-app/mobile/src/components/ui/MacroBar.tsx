import { View, StyleSheet } from 'react-native';
import { AppText } from '../AppText';
import { colors, radius, spacing } from '../../theme';

type Props = {
  label: string;
  value: number;
  target: number;
  color: string;
  unit?: string;
};

export function MacroBar({ label, value, target, color, unit = 'g' }: Props) {
  const pct = target > 0 ? Math.max(0, Math.min(1, value / target)) : 0;
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.labelRow}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <AppText variant="muted" style={styles.label}>{label}</AppText>
      </View>
      <AppText style={styles.value}>
        {Math.round(value)}{unit}
        <AppText variant="muted" style={styles.target}> / {Math.round(target)}{unit}</AppText>
      </AppText>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: 6 },
  target: { fontSize: 12, fontWeight: '500' },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
