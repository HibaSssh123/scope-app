import { Profile } from '../api/client';

export const DEFAULT_CALORIE_TARGET = 2000;

export function macroTargets(profile?: Profile | null) {
  const calories = profile?.calorieTarget ?? DEFAULT_CALORIE_TARGET;
  return {
    calories,
    protein: profile?.proteinTarget ?? Math.round((calories * 0.3) / 4),
    carbs: profile?.carbsTarget ?? Math.round((calories * 0.4) / 4),
    fat: profile?.fatTarget ?? Math.round((calories * 0.3) / 9),
  };
}

export function isToday(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}
