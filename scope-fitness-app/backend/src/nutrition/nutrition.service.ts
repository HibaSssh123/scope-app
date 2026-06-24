import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFoodDto } from './dto/create-food.dto';
import { CreateMealLogDto } from './dto/create-meal-log.dto';

@Injectable()
export class NutritionService {
  constructor(private prisma: PrismaService) {}

  listFoods(search?: string) {
    return this.prisma.food.findMany({
      where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
      orderBy: { name: 'asc' },
      take: 100,
    });
  }

  createFood(dto: CreateFoodDto) { return this.prisma.food.create({ data: dto }); }

  async createMeal(userId: string, dto: CreateMealLogDto) {
    const foods = await this.prisma.food.findMany({ where: { id: { in: dto.items.map((i) => i.foodId) } } });
    const foodMap = new Map(foods.map((f) => [f.id, f]));
    return this.prisma.mealLog.create({
      data: {
        userId,
        mealType: dto.mealType,
        logDate: dto.logDate ? new Date(dto.logDate) : new Date(),
        notes: dto.notes,
        photoUrl: dto.photoUrl,
        items: {
          create: dto.items.map((item) => {
            const food = foodMap.get(item.foodId);
            const q = item.quantity || 1;
            return {
              foodId: item.foodId,
              quantity: q,
              calories: food ? Math.round(food.calories * q) : undefined,
              protein: food ? food.protein * q : undefined,
              carbs: food ? food.carbs * q : undefined,
              fat: food ? food.fat * q : undefined,
            };
          }),
        },
      },
      include: { items: { include: { food: true } } },
    });
  }

  myMeals(userId: string) {
    return this.prisma.mealLog.findMany({
      where: { userId },
      include: { items: { include: { food: true } } },
      orderBy: { logDate: 'desc' },
      take: 50,
    });
  }

  async summary(userId: string) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const meals = await this.prisma.mealLog.findMany({
      where: { userId, logDate: { gte: start } },
      include: { items: true },
    });
    const totals = meals.flatMap((m) => m.items).reduce((acc, item) => ({
      calories: acc.calories + (item.calories || 0),
      protein: acc.protein + (item.protein || 0),
      carbs: acc.carbs + (item.carbs || 0),
      fat: acc.fat + (item.fat || 0),
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    return { date: start, mealsCount: meals.length, totals };
  }
}
