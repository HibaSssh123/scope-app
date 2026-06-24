import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthUser } from '../common/types/auth-user.type';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { CreateProgramDto } from './dto/create-program.dto';
import { LogWorkoutDto } from './dto/log-workout.dto';
import { WorkoutsService } from './workouts.service';

@ApiTags('workouts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workouts')
export class WorkoutsController {
  constructor(private workouts: WorkoutsService) {}

  @Get('exercises')
  exercises() { return this.workouts.listExercises(); }

  @Roles(UserRole.COACH, UserRole.ADMIN)
  @Post('exercises')
  createExercise(@Body() dto: CreateExerciseDto) { return this.workouts.createExercise(dto); }

  @Get('programs')
  programs(@CurrentUser() user: AuthUser) { return this.workouts.listPrograms(user.id); }

  @Roles(UserRole.COACH, UserRole.ADMIN)
  @Post('programs')
  createProgram(@CurrentUser() user: AuthUser, @Body() dto: CreateProgramDto) { return this.workouts.createProgram(user.id, dto); }

  @Post('logs')
  log(@CurrentUser() user: AuthUser, @Body() dto: LogWorkoutDto) { return this.workouts.logWorkout(user.id, dto); }

  @Get('logs/me')
  logs(@CurrentUser() user: AuthUser) { return this.workouts.myLogs(user.id); }
}
