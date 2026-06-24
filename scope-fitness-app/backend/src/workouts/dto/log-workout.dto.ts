import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsDateString, IsInt, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

class LogExerciseDto {
  @IsString() exerciseId: string;
  @IsOptional() @IsInt() sets?: number;
  @IsOptional() @IsInt() reps?: number;
  @IsOptional() @IsNumber() weightKg?: number;
  @IsOptional() @IsInt() durationMinutes?: number;
  @IsOptional() @IsNumber() distanceKm?: number;
  @IsOptional() @IsBoolean() completed?: boolean;
}

export class LogWorkoutDto {
  @IsOptional() @IsString() programId?: string;
  @IsOptional() @IsDateString() workoutDate?: string;
  @IsOptional() @IsInt() durationMinutes?: number;
  @IsOptional() @IsInt() caloriesBurned?: number;
  @IsOptional() @IsString() notes?: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => LogExerciseDto)
  exercises: LogExerciseDto[] = [];
}
