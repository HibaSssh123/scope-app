import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
export class AddWeightDto {
  @IsNumber() weightKg: number;
  @IsOptional() @IsDateString() logDate?: string;
  @IsOptional() @IsString() notes?: string;
}
export class AddPhotoDto {
  @IsString() imageUrl: string;
  @IsOptional() @IsString() caption?: string;
  @IsOptional() @IsDateString() logDate?: string;
}
export class AddMeasurementDto {
  @IsOptional() @IsNumber() chestCm?: number;
  @IsOptional() @IsNumber() waistCm?: number;
  @IsOptional() @IsNumber() hipsCm?: number;
  @IsOptional() @IsNumber() armCm?: number;
  @IsOptional() @IsNumber() thighCm?: number;
  @IsOptional() @IsDateString() logDate?: string;
}
