import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UsersService } from '../../users/users.service';
import { SUBSCRIPTION_KEY } from '../decorators/subscription.decorator';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string>(SUBSCRIPTION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true;

    const { user } = context.switchToHttp().getRequest();
    const fullUser = await this.usersService.findById(user.id);

    if (fullUser.subscriptionTier === 'free' && required === 'premium') {
      throw new ForbiddenException('Premium subscription required');
    }

    if (
      fullUser.subscriptionTier === 'premium' &&
      fullUser.subscriptionExpiresAt &&
      new Date(fullUser.subscriptionExpiresAt) < new Date()
    ) {
      throw new ForbiddenException('Subscription expired');
    }

    return true;
  }
}
