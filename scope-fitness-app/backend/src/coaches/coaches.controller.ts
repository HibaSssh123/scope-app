import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthUser } from '../common/types/auth-user.type';
import { AssignClientDto, SendFeedbackDto } from './dto/coach.dto';
import { CoachesService } from './coaches.service';

@ApiTags('coaches')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('coaches')
export class CoachesController {
  constructor(private coaches: CoachesService) {}

  @Roles(UserRole.COACH)
  @Get('clients') clients(@CurrentUser() user: AuthUser) { return this.coaches.clients(user.id); }

  @Roles(UserRole.ADMIN)
  @Post('assign') assign(@Body() dto: AssignClientDto) { return this.coaches.assign(dto); }

  @Roles(UserRole.COACH)
  @Post('feedback') feedback(@CurrentUser() user: AuthUser, @Body() dto: SendFeedbackDto) { return this.coaches.feedback(user.id, dto); }

  @Roles(UserRole.COACH)
  @Get('client/:clientId/overview') overview(@CurrentUser() user: AuthUser, @Param('clientId') clientId: string) { return this.coaches.clientOverview(user.id, clientId); }
}
