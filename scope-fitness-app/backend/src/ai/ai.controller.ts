import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthUser } from '../common/types/auth-user.type';
import { AiService } from './ai.service';
import { AiPromptDto } from './dto/ai.dto';

@ApiTags('ai')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private ai: AiService) {}
  @Post('chat') chat(@CurrentUser() user: AuthUser, @Body() dto: AiPromptDto) { return this.ai.chat(user.id, dto); }
  @Post('workout-advice') workout(@CurrentUser() user: AuthUser, @Body() dto: AiPromptDto) { return this.ai.workoutAdvice(user.id, dto); }
  @Post('nutrition-advice') nutrition(@CurrentUser() user: AuthUser, @Body() dto: AiPromptDto) { return this.ai.nutritionAdvice(user.id, dto); }
  @Post('progress-analysis') progress(@CurrentUser() user: AuthUser, @Body() dto: AiPromptDto) { return this.ai.progressAnalysis(user.id, dto); }
  @Get('history') history(@CurrentUser() user: AuthUser) { return this.ai.history(user.id); }
}
