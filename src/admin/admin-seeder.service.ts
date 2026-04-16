import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole, SubscriptionTier } from '../users/user.schema';

@Injectable()
export class AdminSeederService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeederService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private config: ConfigService,
  ) {}

  async onModuleInit() {
    await this.seedAdmin();
  }

  private async seedAdmin() {
    const email = this.config.get<string>('ADMIN_EMAIL');
    const password = this.config.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      this.logger.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env — skipping admin seed');
      return;
    }

    const existing = await this.userModel.findOne({ email });

    if (existing) {
      if (existing.role !== UserRole.ADMIN) {
        await this.userModel.updateOne({ email }, { role: UserRole.ADMIN });
        this.logger.log(`Promoted existing user ${email} to admin`);
      } else {
        this.logger.log(`Admin ${email} already exists — skipping`);
      }
      return;
    }

    const hashed = await bcrypt.hash(password, 12);
    await this.userModel.create({
      name: 'Administrator',
      email,
      password: hashed,
      role: UserRole.ADMIN,
      subscriptionTier: SubscriptionTier.PREMIUM,
      isActive: true,
    });

    this.logger.log(`Admin account created: ${email}`);
  }
}