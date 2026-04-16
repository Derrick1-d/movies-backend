import { SetMetadata } from '@nestjs/common';

export const SUBSCRIPTION_KEY = 'subscription';
export const RequireSubscription = (tier: string) => SetMetadata(SUBSCRIPTION_KEY, tier);
