import { View, StyleSheet } from 'react-native';
import { AppText } from '../AppText';
import { colors } from '../../theme';

export function Avatar({ name, size = 44 }: { name?: string; size?: number }) {
  const initials = (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      <AppText style={{ color: colors.onPrimary, fontWeight: '800', fontSize: size * 0.36 }}>{initials}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
