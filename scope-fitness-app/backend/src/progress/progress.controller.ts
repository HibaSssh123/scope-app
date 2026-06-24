import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthUser } from '../common/types/auth-user.type';
import { AddMeasurementDto, AddPhotoDto, AddWeightDto } from './dto/progress.dto';
import { ProgressService } from './progress.service';

@ApiTags('progress')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('progress')
export class ProgressController {
  constructor(private progress: ProgressService) {}

  @Post('weight') addWeight(@CurrentUser() user: AuthUser, @Body() dto: AddWeightDto) { return this.progress.addWeight(user.id, dto); }
  @Get('weight/me') weights(@CurrentUser() user: AuthUser) { return this.progress.weights(user.id); }
  @Post('photos') addPhoto(@CurrentUser() user: AuthUser, @Body() dto: AddPhotoDto) { return this.progress.addPhoto(user.id, dto); }
  @Get('photos/me') photos(@CurrentUser() user: AuthUser) { return this.progress.photos(user.id); }
  @Post('measurements') addMeasurement(@CurrentUser() user: AuthUser, @Body() dto: AddMeasurementDto) { return this.progress.addMeasurement(user.id, dto); }
}
