import { Controller, Get, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getProfile(@Request() req) {
    return this.usersService.findById(req.user.id);
  }

  @Patch('me')
  updateProfile(@Request() req, @Body() dto: UpdateUserDto) {
    return this.usersService.update(req.user.id, dto);
  }

  @Get('me/watchlist')
  getWatchlist(@Request() req) {
    return this.usersService.findById(req.user.id).then(u => u.watchlist);
  }

  @Patch('me/watchlist/:movieId')
  addToWatchlist(@Request() req, @Param('movieId') movieId: string) {
    return this.usersService.addToWatchlist(req.user.id, movieId);
  }

  @Delete('me/watchlist/:movieId')
  removeFromWatchlist(@Request() req, @Param('movieId') movieId: string) {
    return this.usersService.removeFromWatchlist(req.user.id, movieId);
  }
}
