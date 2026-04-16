import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, SubscriptionTier } from './user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const existing = await this.userModel.findOne({ email: createUserDto.email });
    if (existing) throw new ConflictException('Email already in use');

    const hashed = await bcrypt.hash(createUserDto.password, 12);
    const user = new this.userModel({ ...createUserDto, password: hashed });
    return user.save();
  }

  async findByEmail(email: string): Promise<UserDocument> {
    return this.userModel.findOne({ email }).select('+password');
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.userModel.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.userModel.countDocuments(),
    ]);
    return { users, total, page, totalPages: Math.ceil(total / limit) };
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserDocument> {
    if (dto.password) dto.password = await bcrypt.hash(dto.password, 12);
    const user = await this.userModel.findByIdAndUpdate(id, dto, { new: true });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateSubscription(id: string, tier: SubscriptionTier, expiresAt: Date) {
    return this.userModel.findByIdAndUpdate(
      id,
      { subscriptionTier: tier, subscriptionExpiresAt: expiresAt },
      { new: true },
    );
  }

  async addToWatchlist(userId: string, movieId: string) {
    return this.userModel.findByIdAndUpdate(
      userId,
      { $addToSet: { watchlist: movieId } },
      { new: true },
    );
  }

  async removeFromWatchlist(userId: string, movieId: string) {
    return this.userModel.findByIdAndUpdate(
      userId,
      { $pull: { watchlist: movieId } },
      { new: true },
    );
  }

  async deleteUser(id: string) {
    const user = await this.userModel.findByIdAndDelete(id);
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User deleted successfully' };
  }

  async getStats() {
    const [total, premium, free, active] = await Promise.all([
      this.userModel.countDocuments(),
      this.userModel.countDocuments({ subscriptionTier: 'premium' }),
      this.userModel.countDocuments({ subscriptionTier: 'free' }),
      this.userModel.countDocuments({ isActive: true }),
    ]);
    return { total, premium, free, active };
  }
}
