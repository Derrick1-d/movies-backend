import { Controller, Get, Post, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  getPlans() {
    return this.subscriptionsService.getPlans();
  }

  @Get('status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  getStatus(@Request() req) {
    return this.subscriptionsService.getSubscriptionStatus(req.user.id);
  }

  @Post('subscribe/:planId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  subscribe(@Request() req, @Param('planId') planId: string) {
    return this.subscriptionsService.subscribe(req.user.id, planId);
  }

  @Delete('cancel')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  cancel(@Request() req) {
    return this.subscriptionsService.cancelSubscription(req.user.id);
  }
}
