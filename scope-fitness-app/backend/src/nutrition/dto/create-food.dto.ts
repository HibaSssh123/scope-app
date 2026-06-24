import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';
export class CreateFoodDto {
  @IsString() name: string;
  @IsInt() calories: number;
  @IsOptional() @IsNumber() protein?: number;
  @IsOptional() @IsNumber() carbs?: number;
  @IsOptional() @IsNumber() fat?: number;
  @IsOptional() @IsString() servingUnit?: string;
}
