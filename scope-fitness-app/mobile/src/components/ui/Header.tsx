import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../AppText';
import { colors, spacing } from '../../theme';

type Action = { icon: keyof typeof Ionicons.glyphMap; onPress: () => void; badge?: boolean };

export function Header({ title, subtitle, back, actions }: { title: string; subtitle?: string; back?: boolean; actions?: Action[] }) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {back && (
          <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
        )}
        <View>
          <AppText variant="title" numberOfLines={1}>{title}</AppText>
          {subtitle ? <AppText variant="muted">{subtitle}</AppText> : null}
        </View>
      </View>
      <View style={styles.actions}>
        {actions?.map((a, i) => (
          <Pressable key={i} onPress={a.onPress} style={styles.iconBtn} hitSlop={10}>
            <Ionicons name={a.icon} size={22} color={colors.text} />
            {a.badge && <View style={styles.badge} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
  },
  badge: {
    position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger,
  },
});
