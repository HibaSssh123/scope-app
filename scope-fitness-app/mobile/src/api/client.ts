import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const api = axios.create({ baseURL: API_URL, timeout: 8000 });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export type Role = 'USER' | 'COACH' | 'ADMIN';
export type StoredUser = { id: string; email: string; fullName: string; role: Role };

export async function saveSession(accessToken: string, user: StoredUser) {
  await SecureStore.setItemAsync('accessToken', accessToken);
  await SecureStore.setItemAsync('user', JSON.stringify(user));
}

export async function getStoredUser(): Promise<StoredUser | null> {
  const raw = await SecureStore.getItemAsync('user');
  return raw ? JSON.parse(raw) : null;
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync('accessToken');
}

export async function clearSession() {
  await SecureStore.deleteItemAsync('accessToken');
  await SecureStore.deleteItemAsync('user');
}

// Back-compat helpers used by a couple of older screens.
export const saveToken = (t: string) => SecureStore.setItemAsync('accessToken', t);
export const clearToken = clearSession;

// ---- Domain types -----------------------------------------------------------

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type FitnessGoal = 'WEIGHT_LOSS' | 'MUSCLE_GAIN' | 'MAINTENANCE';
export type FitnessLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export type Profile = {
  id: string;
  userId: string;
  age?: number | null;
  gender?: Gender | null;
  heightCm?: number | null;
  currentWeightKg?: number | null;
  targetWeightKg?: number | null;
  fitnessLevel: FitnessLevel;
  fitnessGoal: FitnessGoal;
  trainingFrequency: number;
  medicalNotes?: string | null;
  calorieTarget?: number | null;
  proteinTarget?: number | null;
  carbsTarget?: number | null;
  fatTarget?: number | null;
};

export type UpdateProfileInput = Partial<{
  age: number; gender: Gender; heightCm: number; currentWeightKg: number; targetWeightKg: number;
  fitnessLevel: FitnessLevel; fitnessGoal: FitnessGoal; trainingFrequency: number; medicalNotes: string;
  calorieTarget: number; proteinTarget: number; carbsTarget: number; fatTarget: number;
}>;

export type Food = {
  id: string; name: string; brand?: string; calories: number; protein: number;
  carbs: number; fat: number; servingSize?: number; servingUnit: string;
};

export type MealItem = { id: string; foodId: string; quantity: number; calories?: number; protein?: number; carbs?: number; fat?: number; food: Food };
export type MealLog = { id: string; mealType: MealType; logDate: string; notes?: string; items: MealItem[] };
export type NutritionSummary = { date: string; mealsCount: number; totals: { calories: number; protein: number; carbs: number; fat: number } };

export type Exercise = { id: string; name: string; category: string; equipment?: string; targetMuscles: string[]; instructions?: string };
export type WorkoutProgram = { id: string; title: string; description?: string; goal?: FitnessGoal; difficulty?: FitnessLevel; days?: any[] };
export type WorkoutLog = { id: string; programId?: string; workoutDate: string; durationMinutes?: number; caloriesBurned?: number; notes?: string; exercises: any[] };

export type DashboardData = {
  profile: Profile | null;
  latestWeight: { id: string; weightKg: number; logDate: string } | null;
  mealsLogged: number;
  workoutsCompleted: number;
  subscription: { status: string; trialEndsAt?: string; endsAt?: string } | null;
  unreadNotifications: number;
};

export type AiMessage = { id: string; role: 'user' | 'assistant'; content: string; intent?: string; createdAt?: string };

export type AppNotification = { id: string; type: string; title: string; body?: string; read: boolean; createdAt: string };

export type CoachClient = { id: string; fullName?: string; email: string; profile?: Profile };

// ---- API surface, one function per real backend route ----------------------

export const AuthApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; user: StoredUser }>('/auth/login', { email, password }).then((r) => r.data),
  register: (fullName: string, email: string, password: string) =>
    api.post<{ accessToken: string; user: StoredUser }>('/auth/register', { fullName, email, password }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const ProfilesApi = {
  getMine: () => api.get<Profile>('/profiles/me').then((r) => r.data),
  updateMine: (dto: UpdateProfileInput) => api.put<Profile>('/profiles/me', dto).then((r) => r.data),
};

export const DashboardApi = {
  mine: () => api.get<DashboardData>('/dashboard/me').then((r) => r.data),
};

export const NutritionApi = {
  listFoods: (search?: string) => api.get<Food[]>('/nutrition/foods', { params: search ? { search } : undefined }).then((r) => r.data),
  logMeal: (mealType: MealType, items: { foodId: string; quantity: number }[], logDate?: string) =>
    api.post<MealLog>('/nutrition/meals', { mealType, items, logDate }).then((r) => r.data),
  myMeals: () => api.get<MealLog[]>('/nutrition/meals/me').then((r) => r.data),
  summary: () => api.get<NutritionSummary>('/nutrition/summary/me').then((r) => r.data),
  lookupBarcode: (code: string) => api.get<Food>(`/nutrition/barcode/${code}`).then((r) => r.data),
};

export const WorkoutsApi = {
  exercises: () => api.get<Exercise[]>('/workouts/exercises').then((r) => r.data),
  programs: () => api.get<WorkoutProgram[]>('/workouts/programs').then((r) => r.data),
  logWorkout: (dto: { programId?: string; durationMinutes?: number; caloriesBurned?: number; notes?: string; exercises: any[] }) =>
    api.post<WorkoutLog>('/workouts/logs', dto).then((r) => r.data),
  myLogs: () => api.get<WorkoutLog[]>('/workouts/logs/me').then((r) => r.data),
};

export const ProgressApi = {
  myWeights: () => api.get('/progress/weight/me').then((r) => r.data),
  addWeight: (weightKg: number, notes?: string) => api.post('/progress/weight', { weightKg, notes }).then((r) => r.data),
};

export const AiApi = {
  chat: (message: string, intent?: string) => api.post<{ answer: string }>('/ai/chat', { message, intent }).then((r) => r.data),
  history: () => api.get<AiMessage[]>('/ai/history').then((r) => r.data),
};

export const CoachesApi = {
  clients: () => api.get<CoachClient[]>('/coaches/clients').then((r) => r.data),
  clientOverview: (clientId: string) => api.get(`/coaches/client/${clientId}/overview`).then((r) => r.data),
  sendFeedback: (clientId: string, message: string) => api.post('/coaches/feedback', { clientId, message }).then((r) => r.data),
};

export const SubscriptionsApi = {
  status: () => api.get('/subscriptions/status').then((r) => r.data),
  startTrial: () => api.post('/subscriptions/start-trial', {}).then((r) => r.data),
  subscribe: () => api.post('/subscriptions/subscribe', {}).then((r) => r.data),
  cancel: () => api.post('/subscriptions/cancel', {}).then((r) => r.data),
};

export const NotificationsApi = {
  list: () => api.get<AppNotification[]>('/notifications').then((r) => r.data),
  markRead: (id: string) => api.post(`/notifications/${id}/read`, {}).then((r) => r.data),
};

export const AdminApi = {
  stats: () => api.get('/admin/stats').then((r) => r.data),
  users: () => api.get('/admin/users').then((r) => r.data),
};
