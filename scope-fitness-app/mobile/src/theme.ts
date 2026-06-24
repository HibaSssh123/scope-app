export const colors = {
  bg: '#121214',
  bgElevated: '#17181B',
  card: '#1D1D21',
  cardAlt: '#24252A',
  text: '#E3E3E3',
  textStrong: '#FFFFFF',
  muted: '#8E8E93',
  mutedDim: '#5C5C60',
  primary: '#00E676',
  primaryDim: '#0F3324',
  onPrimary: '#03150C',
  blue: '#1A73E8',
  blueDim: '#102A4C',
  protein: '#F472B6',
  carbs: '#FBBF24',
  fat: '#60A5FA',
  danger: '#EF4444',
  warning: '#F59E0B',
  border: '#2C2D31',
  borderLight: '#3A3B40',
  white: '#FFFFFF',
  offWhite: '#F4F5F7',
  inkOnLight: '#15161A',
  mutedOnLight: '#6B6E76',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 36 };

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, xxl: 26, pill: 999 };

export const font = {
  h1: { fontSize: 30, fontWeight: '800' as const },
  h2: { fontSize: 22, fontWeight: '800' as const },
  h3: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  small: { fontSize: 13, fontWeight: '500' as const },
  tiny: { fontSize: 11, fontWeight: '600' as const },
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  fab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
};

export const goalLabel: Record<string, string> = {
  WEIGHT_LOSS: 'Lose weight',
  MUSCLE_GAIN: 'Gain muscle',
  MAINTENANCE: 'Maintain',
};

export const levelLabel: Record<string, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export const macroColor: Record<'protein' | 'carbs' | 'fat', string> = {
  protein: colors.protein,
  carbs: colors.carbs,
  fat: colors.fat,
};

export const mealTypeLabel: Record<string, string> = {
  BREAKFAST: 'Breakfast',
  LUNCH: 'Lunch',
  DINNER: 'Dinner',
  SNACK: 'Snacks',
};

export const mealTypeIcon: Record<string, string> = {
  BREAKFAST: 'sunny-outline',
  LUNCH: 'restaurant-outline',
  DINNER: 'moon-outline',
  SNACK: 'cafe-outline',
};
