import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubscriptionPlan, SubscriptionPlanDocument } from './subscription-plan.schema';
import { UsersService } from '../users/users.service';
import { SubscriptionTier } from '../users/user.schema';

@Injectable()
export class SubscriptionsService implements OnModuleInit {
  constructor(
    @InjectModel(SubscriptionPlan.name) private planModel: Model<SubscriptionPlanDocument>,
    private usersService: UsersService,
  ) {}

  async onModuleInit() {
    await this.seedPlans();
  }

  async getPlans() {
    return this.planModel.find({ isActive: true }).sort({ price: 1 });
  }

  async getAllPlans() {
    return this.planModel.find().sort({ price: 1 });
  }

  async getPlanById(id: string) {
    const plan = await this.planModel.findById(id);
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async subscribe(userId: string, planId: string) {
    const plan = await this.getPlanById(planId);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + plan.durationDays);

    const user = await this.usersService.updateSubscription(
      userId,
      SubscriptionTier.PREMIUM,
      expiresAt,
    );

    return {
      message: 'Subscription activated successfully',
      user,
      plan,
      expiresAt,
    };
  }

  async cancelSubscription(userId: string) {
    const user = await this.usersService.updateSubscription(
      userId,
      SubscriptionTier.FREE,
      null as unknown as Date,
    );
    return { message: 'Subscription cancelled', user };
  }

  async getSubscriptionStatus(userId: string) {
    const user = await this.usersService.findById(userId);
    const isExpired =
      user.subscriptionTier === 'premium' &&
      user.subscriptionExpiresAt &&
      new Date(user.subscriptionExpiresAt) < new Date();

    return {
      tier: isExpired ? 'free' : user.subscriptionTier,
      expiresAt: user.subscriptionExpiresAt,
      isActive: !isExpired && user.subscriptionTier === 'premium',
    };
  }

  async createPlan(dto: Partial<SubscriptionPlan>) {
    return this.planModel.create(dto);
  }

  async updatePlan(id: string, dto: Partial<SubscriptionPlan>) {
    const plan = await this.planModel.findByIdAndUpdate(id, dto, { new: true });
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async deletePlan(id: string) {
    await this.planModel.findByIdAndDelete(id);
    return { message: 'Plan deleted' };
  }

  private async seedPlans() {
    const count = await this.planModel.countDocuments();
    if (count > 0) return;

    await this.planModel.insertMany([
      {
        name: 'Free',
        slug: 'free',
        price: 0,
        durationDays: 0,
        features: [
          'Browse all movies',
          'Watch trailers',
          'Basic categories',
          'Create watchlist',
        ],
        isActive: true,
        isPopular: false,
      },
      {
        name: 'Premium Monthly',
        slug: 'premium-monthly',
        price: 9.99,
        durationDays: 30,
        features: [
          'Everything in Free',
          'Full HD streaming',
          'Unlimited movies & TV',
          'Premium categories',
          'No ads',
          'Download for offline',
        ],
        isActive: true,
        isPopular: true,
      },
      {
        name: 'Premium Yearly',
        slug: 'premium-yearly',
        price: 79.99,
        durationDays: 365,
        features: [
          'Everything in Premium Monthly',
          '4K Ultra HD',
          '2 months free',
          'Priority support',
          'Early access to new content',
        ],
        isActive: true,
        isPopular: false,
      },
    ]);
  }
}