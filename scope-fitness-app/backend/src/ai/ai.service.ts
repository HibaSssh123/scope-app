import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { AiPromptDto } from './dto/ai.dto';

@Injectable()
export class AiService {
  constructor(private prisma: PrismaService, private config: ConfigService) {}

  async chat(userId: string, dto: AiPromptDto) {
    const context = await this.buildUserContext(userId);
    const aiUrl = this.config.get<string>('AI_SERVICE_URL') || 'http://localhost:8000';

    await this.prisma.aiMessage.create({ data: { userId, role: 'user', content: dto.message, intent: dto.intent || 'chat' } });

    let answer = 'AI service is not available now. Stay consistent with your program and ask your coach for personalized changes.';
    try {
      const response = await fetch(`${aiUrl}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: dto.message, intent: dto.intent || 'chat', context }),
      });
      const data = await response.json();
      answer = data.answer || data.message || answer;
    } catch (error) {
      answer = 'AI fallback: focus on progressive training, balanced meals, enough sleep, and hydration. For medical symptoms, contact a professional.';
    }

    await this.prisma.aiMessage.create({ data: { userId, role: 'assistant', content: answer, intent: dto.intent || 'chat' } });
    return { answer };
  }

  workoutAdvice(userId: string, dto: AiPromptDto) { return this.chat(userId, { ...dto, intent: 'workout_advice' }); }
  nutritionAdvice(userId: string, dto: AiPromptDto) { return this.chat(userId, { ...dto, intent: 'nutrition_advice' }); }
  progressAnalysis(userId: string, dto: AiPromptDto) { return this.chat(userId, { ...dto, intent: 'progress_analysis' }); }

  history(userId: string) {
    return this.prisma.aiMessage.findMany({ where: { userId }, orderBy: { createdAt: 'asc' }, take: 100 });
  }

  private async buildUserContext(userId: string) {
    const [user, workouts, meals, weights] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, fullName: true, profile: true } }),
      this.prisma.workoutLog.findMany({ where: { userId }, orderBy: { workoutDate: 'desc' }, take: 5, include: { exercises: { include: { exercise: true } } } }),
      this.prisma.mealLog.findMany({ where: { userId }, orderBy: { logDate: 'desc' }, take: 5, include: { items: { include: { food: true } } } }),
      this.prisma.progressWeight.findMany({ where: { userId }, orderBy: { logDate: 'desc' }, take: 5 }),
    ]);
    return { user, recentWorkouts: workouts, recentMeals: meals, recentWeights: weights };
  }
}
