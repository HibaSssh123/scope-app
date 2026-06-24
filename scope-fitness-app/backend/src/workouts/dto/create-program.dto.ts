import { FitnessGoal, FitnessLevel } from '@prisma/client';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
export class CreateProgramDto {
  @IsString() title: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(FitnessGoal) goal?: FitnessGoal;
  @IsOptional() @IsEnum(FitnessLevel) difficulty?: FitnessLevel;
  @IsOptional() @IsBoolean() isTemplate?: boolean;
  @IsOptional() @IsString() assignedToId?: string;
}
