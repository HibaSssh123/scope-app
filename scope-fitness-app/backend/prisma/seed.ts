import { PrismaClient, UserRole, FitnessGoal, FitnessLevel, MealType, SubscriptionStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

function loadJson<T>(file: string): T[] {
  const full = path.join(__dirname, 'data', file);
  if (!fs.existsSync(full)) {
    console.warn(`[seed] dataset not found: ${full} — skipping`);
    return [];
  }
  return JSON.parse(fs.readFileSync(full, 'utf-8')) as T[];
}

async function upsertUser(email: string, fullName: string, password: string, role: UserRole) {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    update: { fullName, role, passwordHash },
    create: { email, fullName, role, passwordHash },
  });
}

async function main() {
  const admin = await upsertUser('admin@scopefitness.app', 'Scope Admin', 'Admin123!', UserRole.ADMIN);
  const coach = await upsertUser('coach@scopefitness.app', 'Ranya Safine Coach', 'Coach123!', UserRole.COACH);
  const user = await upsertUser('user@scopefitness.app', 'Ranya Safine', 'User123!', UserRole.USER);

  await prisma.userProfile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      age: 22,
      gender: 'FEMALE',
      heightCm: 168,
      currentWeightKg: 65,
      targetWeightKg: 60,
      fitnessLevel: FitnessLevel.BEGINNER,
      fitnessGoal: FitnessGoal.WEIGHT_LOSS,
      trainingFrequency: 4,
      calorieTarget: 1800,
      proteinTarget: 120,
      carbsTarget: 180,
      fatTarget: 55,
    },
  });

  await prisma.coachProfile.upsert({
    where: { userId: coach.id },
    update: {},
    create: {
      userId: coach.id,
      bio: 'Certified fitness coach specialized in weight loss and strength training.',
      specialties: ['Weight loss', 'Strength training', 'Nutrition habits'],
      yearsExperience: 5,
      certification: 'Personal Trainer Certificate',
    },
  });

  await prisma.coachClient.upsert({
    where: { coachId_clientId: { coachId: coach.id, clientId: user.id } },
    update: { active: true },
    create: { coachId: coach.id, clientId: user.id },
  });

  const premiumPlan = await prisma.subscriptionPlan.upsert({
    where: { name: 'Premium' },
    update: {},
    create: {
      name: 'Premium',
      price: 99,
      currency: 'MAD',
      features: ['Unlimited AI chat', 'Coach follow-up', 'Advanced progress analytics', 'Premium workout plans'],
    },
  });

  const existingSub = await prisma.subscription.findFirst({ where: { userId: user.id } });
  if (!existingSub) {
    await prisma.subscription.create({
      data: {
        userId: user.id,
        planId: premiumPlan.id,
        status: SubscriptionStatus.TRIAL,
        trialEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // ---- Foods: bulk-loaded from the Open Food Facts dataset -----------------
  type FoodSeed = { name: string; calories: number; protein: number; carbs: number; fat: number; servingUnit: string };
  const foods = loadJson<FoodSeed>('foods.json');
  if (foods.length > 0) {
    const existingFoods = await prisma.food.count();
    if (existingFoods < foods.length) {
      // insert in chunks to stay well under query size limits
      const chunkSize = 1000;
      for (let i = 0; i < foods.length; i += chunkSize) {
        await prisma.food.createMany({ data: foods.slice(i, i + chunkSize), skipDuplicates: true });
      }
    }
    console.log(`[seed] foods in db: ${await prisma.food.count()}`);
  }

  // ---- Exercises: bulk-loaded from the Gym Exercises dataset ----------------
  type ExerciseSeed = { name: string; category: string; equipment?: string; targetMuscles: string[]; instructions?: string; videoUrl?: string | null };
  const exercises = loadJson<ExerciseSeed>('exercises.json');
  if (exercises.length > 0) {
    const existingExercises = await prisma.exercise.count();
    if (existingExercises < exercises.length) {
      const chunkSize = 500;
      for (let i = 0; i < exercises.length; i += chunkSize) {
        await prisma.exercise.createMany({
          data: exercises.slice(i, i + chunkSize).map((e) => ({
            name: e.name,
            category: e.category,
            equipment: e.equipment ?? null,
            targetMuscles: e.targetMuscles ?? [],
            instructions: e.instructions ?? null,
            videoUrl: e.videoUrl ?? null,
          })),
          skipDuplicates: true,
        });
      }
    }
    console.log(`[seed] exercises in db: ${await prisma.exercise.count()}`);
  }

  await prisma.progressWeight.create({ data: { userId: user.id, weightKg: 65, notes: 'Starting point' } });
  await prisma.notification.create({ data: { userId: user.id, type: 'SYSTEM', title: 'Welcome to Scope', body: 'Your account is ready.' } });

  console.log('Seed completed');
  console.log({ admin: admin.email, coach: coach.email, user: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
