import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { FitnessGoal, FitnessLevel, Gender } from '@prisma/client';

export class UpdateProfileDto {
  @IsOptional() @IsInt() @Min(12) @Max(100) age?: number;
  @IsOptional() @IsEnum(Gender) gender?: Gender;
  @IsOptional() @IsNumber() heightCm?: number;
  @IsOptional() @IsNumber() currentWeightKg?: number;
  @IsOptional() @IsNumber() targetWeightKg?: number;
  @IsOptional() @IsEnum(FitnessLevel) fitnessLevel?: FitnessLevel;
  @IsOptional() @IsEnum(FitnessGoal) fitnessGoal?: FitnessGoal;
  @IsOptional() @IsInt() @Min(1) @Max(14) trainingFrequency?: number;
  @IsOptional() @IsString() medicalNotes?: string;
  @IsOptional() @IsInt() calorieTarget?: number;
  @IsOptional() @IsNumber() proteinTarget?: number;
  @IsOptional() @IsNumber() carbsTarget?: number;
  @IsOptional() @IsNumber() fatTarget?: number;
}
