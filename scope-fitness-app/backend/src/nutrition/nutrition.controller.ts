import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthUser } from '../common/types/auth-user.type';
import { CreateFoodDto } from './dto/create-food.dto';
import { CreateMealLogDto } from './dto/create-meal-log.dto';
import { NutritionService } from './nutrition.service';

@ApiTags('nutrition')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('nutrition')
export class NutritionController {
  constructor(private nutrition: NutritionService) {}

  @Get('foods')
  foods(@Query('search') search?: string) { return this.nutrition.listFoods(search); }

  @Post('foods')
  createFood(@Body() dto: CreateFoodDto) { return this.nutrition.createFood(dto); }

  @Post('meals')
  createMeal(@CurrentUser() user: AuthUser, @Body() dto: CreateMealLogDto) { return this.nutrition.createMeal(user.id, dto); }

  @Get('meals/me')
  myMeals(@CurrentUser() user: AuthUser) { return this.nutrition.myMeals(user.id); }

  @Get('summary/me')
  summary(@CurrentUser() user: AuthUser) { return this.nutrition.summary(user.id); }
}
