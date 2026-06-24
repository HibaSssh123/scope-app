import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { AppText } from '../AppText';
import { colors, radius, shadow, spacing } from '../../theme';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'speedometer-outline',
  diary: 'book-outline',
  progress: 'trending-up-outline',
  more: 'menu-outline',
};
const ICONS_FOCUSED: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'speedometer',
  diary: 'book',
  progress: 'trending-up',
  more: 'menu',
};
const LABELS: Record<string, string> = {
  index: 'Dashboard',
  diary: 'Diary',
  progress: 'Progress',
  more: 'More',
};

export function TabBar({ state, descriptors, navigation, onFabPress }: BottomTabBarProps & { onFabPress: () => void }) {
  const insets = useSafeAreaInsets();
  const routes = state.routes;
  const mid = Math.ceil(routes.length / 2);
  const left = routes.slice(0, mid);
  const right = routes.slice(mid);

  const renderTab = (route: (typeof routes)[number]) => {
    const index = routes.findIndex((r) => r.key === route.key);
    const isFocused = state.index === index;
    const name = route.name;
    const onPress = () => {
      const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
    };
    return (
      <Pressable key={route.key} onPress={onPress} style={styles.tab}>
        <Ionicons
          name={isFocused ? ICONS_FOCUSED[name] ?? 'ellipse' : ICONS[name] ?? 'ellipse-outline'}
          size={23}
          color={isFocused ? colors.primary : colors.muted}
        />
        <AppText style={[styles.label, { color: isFocused ? colors.primary : colors.muted }]}>{LABELS[name] ?? name}</AppText>
      </Pressable>
    );
  };

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.row}>
        {left.map(renderTab)}
        <View style={styles.fabSlot} />
        {right.map(renderTab)}
      </View>
      <Pressable onPress={onFabPress} style={[styles.fab, shadow.fab]}>
        <Ionicons name="add" size={30} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  label: { fontSize: 11, fontWeight: '700' },
  fabSlot: { width: 64 },
  fab: {
    position: 'absolute',
    top: -26,
    left: '50%',
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.card,
  },
});
