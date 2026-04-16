import { Controller, Get, Param, Query, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { MoviesService } from './movies.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { SubscriptionGuard } from '../common/guards/subscription.guard';
import { RequireSubscription } from '../common/decorators/subscription.decorator';

@ApiTags('Movies')
@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get('categories')
  getCategories() {
    return this.moviesService.getAllCategories();
  }

  @Get('trending')
  getTrending(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return this.moviesService.getTrending(page);
  }

  @Get('popular')
  getPopular(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return this.moviesService.getPopular(page);
  }

  @Get('top-rated')
  getTopRated(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return this.moviesService.getTopRated(page);
  }

  @Get('now-playing')
  getNowPlaying(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return this.moviesService.getNowPlaying(page);
  }

  @Get('upcoming')
  getUpcoming(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return this.moviesService.getUpcoming(page);
  }

  @Get('search')
  @ApiQuery({ name: 'q', required: true })
  search(
    @Query('q') query: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.searchMovies(query, page);
  }

  @Get('genres')
  getGenres() {
    return this.moviesService.getAllGenres();
  }

  @Get('genre/:genreId')
  getByGenre(
    @Param('genreId', ParseIntPipe) genreId: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.getByGenre(genreId, page);
  }

  @Get('tv/:category')
  getTv(
    @Param('category') category: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.getTvShows(category, page);
  }

  @Get('category/:slug')
  getByCategory(
    @Param('slug') slug: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.getMoviesByCategory(slug, page);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, SubscriptionGuard)
  @RequireSubscription('premium')
  getMovieDetails(@Param('id', ParseIntPipe) id: number) {
    return this.moviesService.getMovieDetails(id);
  }
}
