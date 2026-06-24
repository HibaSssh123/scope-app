import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}
  async stats() {
    const [users, coaches, workouts, meals, premium] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: 'COACH' } }),
      this.prisma.workoutLog.count(),
      this.prisma.mealLog.count(),
      this.prisma.subscription.count({ where: { status: 'PREMIUM' } }),
    ]);
    return { users, coaches, workouts, meals, premiumSubscriptions: premium };
  }
  users() {
    return this.prisma.user.findMany({ select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true }, orderBy: { createdAt: 'desc' } });
  }
}
