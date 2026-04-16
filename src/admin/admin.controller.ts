import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards,
  DefaultValuePipe, ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UsersService } from '../users/users.service';
import { MoviesService } from '../movies/movies.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CreateCategoryDto } from '../movies/dto/category.dto';
import { UpdateUserDto } from '../users/dto/update-user.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(
    private usersService: UsersService,
    private moviesService: MoviesService,
    private subscriptionsService: SubscriptionsService,
  ) {}

  // ─── Dashboard stats ──────────────────────────────────────────────────────

  @Get('stats')
  async getDashboardStats() {
    const userStats = await this.usersService.getStats();
    const plans = await this.subscriptionsService.getAllPlans();
    const categories = await this.moviesService.getAllCategories(true);
    return { users: userStats, plans: plans.length, categories: categories.length };
  }

  // ─── User management ──────────────────────────────────────────────────────

  @Get('users')
  getUsers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.usersService.findAll(page, limit);
  }

  @Patch('users/:id')
  updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Patch('users/:id/activate')
  activateUser(@Param('id') id: string) {
    return this.usersService.update(id, { isActive: true } as any);
  }

  @Patch('users/:id/deactivate')
  deactivateUser(@Param('id') id: string) {
    return this.usersService.update(id, { isActive: false } as any);
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }

  // ─── Category management ──────────────────────────────────────────────────

  @Get('categories')
  getCategories() {
    return this.moviesService.getAllCategories(true);
  }

  @Post('categories')
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.moviesService.createCategory(dto);
  }

  @Patch('categories/:id')
  updateCategory(@Param('id') id: string, @Body() dto: Partial<CreateCategoryDto>) {
    return this.moviesService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.moviesService.deleteCategory(id);
  }

  // ─── Subscription plan management ─────────────────────────────────────────

  @Get('plans')
  getPlans() {
    return this.subscriptionsService.getAllPlans();
  }

  @Post('plans')
  createPlan(@Body() dto: any) {
    return this.subscriptionsService.createPlan(dto);
  }

  @Patch('plans/:id')
  updatePlan(@Param('id') id: string, @Body() dto: any) {
    return this.subscriptionsService.updatePlan(id, dto);
  }

  @Delete('plans/:id')
  deletePlan(@Param('id') id: string) {
    return this.subscriptionsService.deletePlan(id);
  }

  // ─── Manual subscription control ──────────────────────────────────────────

  @Post('users/:id/subscribe/:planId')
  manualSubscribe(@Param('id') id: string, @Param('planId') planId: string) {
    return this.subscriptionsService.subscribe(id, planId);
  }

  @Delete('users/:id/subscription')
  revokeSubscription(@Param('id') id: string) {
    return this.subscriptionsService.cancelSubscription(id);
  }
}
