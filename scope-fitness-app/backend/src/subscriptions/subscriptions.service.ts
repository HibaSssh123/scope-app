import { Injectable } from '@nestjs/common';
import { SubscriptionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  async status(userId: string) {
    const sub = await this.prisma.subscription.findFirst({ where: { userId }, include: { plan: true }, orderBy: { createdAt: 'desc' } });
    return sub || { status: SubscriptionStatus.FREE };
  }

  async startTrial(userId: string) {
    const plan = await this.getPremiumPlan();
    return this.prisma.subscription.create({
      data: { userId, planId: plan.id, status: SubscriptionStatus.TRIAL, trialEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
      include: { plan: true },
    });
  }

  async subscribe(userId: string) {
    const plan = await this.getPremiumPlan();
    const payment = await this.prisma.payment.create({ data: { userId, amount: plan.price, status: 'PAID', reference: `SIM-${Date.now()}` } });
    const subscription = await this.prisma.subscription.create({
      data: { userId, planId: plan.id, status: SubscriptionStatus.PREMIUM, endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      include: { plan: true },
    });
    return { payment, subscription };
  }

  async cancel(userId: string) {
    const sub = await this.prisma.subscription.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
    if (!sub) return { status: SubscriptionStatus.FREE };
    return this.prisma.subscription.update({ where: { id: sub.id }, data: { status: SubscriptionStatus.CANCELLED } });
  }

  private async getPremiumPlan() {
    return this.prisma.subscriptionPlan.upsert({
      where: { name: 'Premium' },
      update: {},
      create: { name: 'Premium', price: 99, currency: 'MAD', features: ['Unlimited AI', 'Coach follow-up', 'Advanced analytics'] },
    });
  }
}
