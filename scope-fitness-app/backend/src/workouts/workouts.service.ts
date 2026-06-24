import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { CreateProgramDto } from './dto/create-program.dto';
import { LogWorkoutDto } from './dto/log-workout.dto';

@Injectable()
export class WorkoutsService {
  constructor(private prisma: PrismaService) {}

  listExercises() { return this.prisma.exercise.findMany({ orderBy: { name: 'asc' } }); }
  createExercise(dto: CreateExerciseDto) { return this.prisma.exercise.create({ data: dto }); }

  listPrograms(userId: string) {
    return this.prisma.workoutProgram.findMany({
      where: { OR: [{ assignedToId: userId }, { isTemplate: true }] },
      include: { days: { include: { exercises: { include: { exercise: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  createProgram(creatorId: string, dto: CreateProgramDto) {
    return this.prisma.workoutProgram.create({ data: { ...dto, createdById: creatorId } });
  }

  logWorkout(userId: string, dto: LogWorkoutDto) {
    return this.prisma.workoutLog.create({
      data: {
        userId,
        programId: dto.programId,
        workoutDate: dto.workoutDate ? new Date(dto.workoutDate) : new Date(),
        durationMinutes: dto.durationMinutes,
        caloriesBurned: dto.caloriesBurned,
        notes: dto.notes,
        exercises: { create: dto.exercises.map((e) => ({ ...e })) },
      },
      include: { exercises: { include: { exercise: true } } },
    });
  }

  myLogs(userId: string) {
    return this.prisma.workoutLog.findMany({
      where: { userId },
      include: { exercises: { include: { exercise: true } }, program: true },
      orderBy: { workoutDate: 'desc' },
      take: 50,
    });
  }
}
