import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthUser } from '../common/types/auth-user.type';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('subscriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private subscriptions: SubscriptionsService) {}
  @Get('status') status(@CurrentUser() user: AuthUser) { return this.subscriptions.status(user.id); }
  @Post('start-trial') startTrial(@CurrentUser() user: AuthUser) { return this.subscriptions.startTrial(user.id); }
  @Post('subscribe') subscribe(@CurrentUser() user: AuthUser) { return this.subscriptions.subscribe(user.id); }
  @Post('cancel') cancel(@CurrentUser() user: AuthUser) { return this.subscriptions.cancel(user.id); }
}
