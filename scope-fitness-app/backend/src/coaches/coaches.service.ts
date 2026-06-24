import { ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AssignClientDto, SendFeedbackDto } from './dto/coach.dto';

@Injectable()
export class CoachesService {
  constructor(private prisma: PrismaService) {}

  clients(coachId: string) {
    return this.prisma.coachClient.findMany({
      where: { coachId, active: true },
      include: { client: { select: { id: true, fullName: true, email: true, profile: true, progressWeights: { orderBy: { logDate: 'desc' }, take: 5 } } } },
    });
  }

  async assign(dto: AssignClientDto) {
    const coach = await this.prisma.user.findUnique({ where: { id: dto.coachId } });
    if (!coach || coach.role !== UserRole.COACH) throw new ForbiddenException('coachId must be a COACH user');
    return this.prisma.coachClient.upsert({
      where: { coachId_clientId: { coachId: dto.coachId, clientId: dto.clientId } },
      update: { active: true },
      create: { coachId: dto.coachId, clientId: dto.clientId },
    });
  }

  feedback(coachId: string, dto: SendFeedbackDto) {
    return this.prisma.coachFeedback.create({ data: { coachId, clientId: dto.clientId, message: dto.message, rating: dto.rating } });
  }

  async clientOverview(coachId: string, clientId: string) {
    const assigned = await this.prisma.coachClient.findFirst({ where: { coachId, clientId, active: true } });
    if (!assigned) throw new ForbiddenException('Client is not assigned to this coach');
    const [client, workouts, meals, weights, feedback] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: clientId }, select: { id: true, fullName: true, email: true, profile: true } }),
      this.prisma.workoutLog.findMany({ where: { userId: clientId }, orderBy: { workoutDate: 'desc' }, take: 10 }),
      this.prisma.mealLog.findMany({ where: { userId: clientId }, orderBy: { logDate: 'desc' }, take: 10, include: { items: true } }),
      this.prisma.progressWeight.findMany({ where: { userId: clientId }, orderBy: { logDate: 'desc' }, take: 10 }),
      this.prisma.coachFeedback.findMany({ where: { clientId }, orderBy: { createdAt: 'desc' }, take: 10 }),
    ]);
    return { client, workouts, meals, weights, feedback };
  }
}
