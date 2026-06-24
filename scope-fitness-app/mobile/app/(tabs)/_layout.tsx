import { useState } from 'react';
import { Tabs, router } from 'expo-router';
import { TabBar } from '../../src/components/ui/TabBar';
import { QuickActionSheet, QuickAction } from '../../src/components/ui/QuickActionSheet';
import { colors } from '../../src/theme';

export default function TabsLayout() {
  const [sheetOpen, setSheetOpen] = useState(false);

  const actions: QuickAction[] = [
    { key: 'food', label: 'Log food', icon: 'restaurant-outline', color: colors.primary, onPress: () => router.push('/food-search?mealType=SNACK') },
    { key: 'workout', label: 'Log workout', icon: 'barbell-outline', color: colors.blue, onPress: () => router.push('/workouts') },
    { key: 'weight', label: 'Log weight', icon: 'scale-outline', color: colors.fat, onPress: () => router.push('/(tabs)/progress') },
    { key: 'ai', label: 'Ask AI coach', icon: 'sparkles-outline', color: colors.protein, onPress: () => router.push('/ai') },
  ];

  return (
    <>
      <Tabs
        tabBar={(props) => <TabBar {...props} onFabPress={() => setSheetOpen(true)} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="index" options={{ title: 'Dashboard' }} />
        <Tabs.Screen name="diary" options={{ title: 'Diary' }} />
        <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
        <Tabs.Screen name="more" options={{ title: 'More' }} />
      </Tabs>
      <QuickActionSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} actions={actions} />
    </>
  );
}
