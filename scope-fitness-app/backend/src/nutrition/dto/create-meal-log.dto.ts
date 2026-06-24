import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { MealType } from '@prisma/client';

class MealItemDto {
  @IsString() foodId: string;
  @IsNumber() quantity: number;
}

export class CreateMealLogDto {
  @IsEnum(MealType) mealType: MealType;
  @IsOptional() @IsDateString() logDate?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() photoUrl?: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => MealItemDto)
  items: MealItemDto[];
}
