import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService, private redis: RedisService) {}

  async mine(userId: string) {
    const cacheKey = `dashboard:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return cached;
    const [profile, weight, meals, workouts, subscription, notifications] = await Promise.all([
      this.prisma.userProfile.findUnique({ where: { userId } }),
      this.prisma.progressWeight.findFirst({ where: { userId }, orderBy: { logDate: 'desc' } }),
      this.prisma.mealLog.count({ where: { userId } }),
      this.prisma.workoutLog.count({ where: { userId } }),
      this.prisma.subscription.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, include: { plan: true } }),
      this.prisma.notification.count({ where: { userId, read: false } }),
    ]);
    const result = { profile, latestWeight: weight, mealsLogged: meals, workoutsCompleted: workouts, subscription, unreadNotifications: notifications };
    await this.redis.set(cacheKey, result, 120);
    return result;
  }
}
