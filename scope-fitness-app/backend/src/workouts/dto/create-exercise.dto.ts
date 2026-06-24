import { IsArray, IsOptional, IsString } from 'class-validator';
export class CreateExerciseDto {
  @IsString() name: string;
  @IsString() category: string;
  @IsOptional() @IsString() equipment?: string;
  @IsArray() targetMuscles: string[];
  @IsOptional() @IsString() instructions?: string;
  @IsOptional() @IsString() videoUrl?: string;
}
