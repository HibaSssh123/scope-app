import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
export class AssignClientDto { @IsString() coachId: string; @IsString() clientId: string; }
export class SendFeedbackDto { @IsString() clientId: string; @IsString() message: string; @IsOptional() @IsInt() @Min(1) @Max(5) rating?: number; }
