import { IsOptional, IsString } from 'class-validator';
export class AiPromptDto {
  @IsString() message: string;
  @IsOptional() @IsString() intent?: string;
}
