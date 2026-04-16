import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TmdbService } from './tmdb.service';
import { MovieCategory, MovieCategoryDocument } from './movie-category.schema';
import { CreateCategoryDto } from './dto/category.dto';

@Injectable()
export class MoviesService implements OnModuleInit {
  constructor(
    @InjectModel(MovieCategory.name) private categoryModel: Model<MovieCategoryDocument>,
    private tmdb: TmdbService,
  ) {}

  async onModuleInit() {
    await this.seedDefaultCategories();
  }
  // ─── TMDB pass-throughs ───────────────────────────────────────────────────

  async getTrending(page = 1) {
    return this.tmdb.getTrending('movie', 'week', page);
  }

  async getPopular(page = 1) {
    return this.tmdb.getPopular(page);
  }

  async getTopRated(page = 1) {
    return this.tmdb.getTopRated(page);
  }

  async getNowPlaying(page = 1) {
    return this.tmdb.getNowPlaying(page);
  }

  async getUpcoming(page = 1) {
    return this.tmdb.getUpcoming(page);
  }

  async getMovieDetails(id: number) {
    return this.tmdb.getMovieDetails(id);
  }

  async searchMovies(query: string, page = 1) {
    return this.tmdb.searchMovies(query, page);
  }

  async getByGenre(genreId: number, page = 1) {
    return this.tmdb.getByGenre(genreId, page);
  }

  async getAllGenres() {
    return this.tmdb.getGenres();
  }

  async getTvShows(category = 'popular', page = 1) {
    return this.tmdb.getTvShows(category, page);
  }

  // ─── Custom categories (admin-managed) ───────────────────────────────────

  async getAllCategories(includeInactive = false) {
    const filter = includeInactive ? {} : { isActive: true };
    return this.categoryModel.find(filter).sort({ sortOrder: 1, name: 1 });
  }

  async getCategoryBySlug(slug: string) {
    const cat = await this.categoryModel.findOne({ slug, isActive: true });
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async getMoviesByCategory(slug: string, page = 1) {
    const cat = await this.categoryModel.findOne({ slug, isActive: true });

    // fallback map if category not in DB yet
    const builtIn: Record<string, () => Promise<any>> = {
      trending: () => this.tmdb.getTrending('movie', 'week', page),
      popular: () => this.tmdb.getPopular(page),
      'top-rated': () => this.tmdb.getTopRated(page),
      'now-playing': () => this.tmdb.getNowPlaying(page),
      upcoming: () => this.tmdb.getUpcoming(page),
    };

    if (!cat) {
      const fn = builtIn[slug];
      return fn ? fn() : this.tmdb.getPopular(page);
    }

    if (cat.tmdbGenreId) {
      return this.tmdb.getByGenre(cat.tmdbGenreId, page);
    }

    const fn = builtIn[cat.slug];
    return fn ? fn() : this.tmdb.getPopular(page);
  }

  async createCategory(dto: CreateCategoryDto) {
    return this.categoryModel.create(dto);
  }

  async updateCategory(id: string, dto: Partial<CreateCategoryDto>) {
    const cat = await this.categoryModel.findByIdAndUpdate(id, dto, { new: true });
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async deleteCategory(id: string) {
    const cat = await this.categoryModel.findByIdAndDelete(id);
    if (!cat) throw new NotFoundException('Category not found');
    return { message: 'Category deleted' };
  }

  async seedDefaultCategories() {
    const count = await this.categoryModel.countDocuments();
    if (count > 0) return;

    const defaults = [
      { name: 'Trending', slug: 'trending', sortOrder: 1, isPremium: false },
      { name: 'Popular', slug: 'popular', sortOrder: 2, isPremium: false },
      { name: 'Top Rated', slug: 'top-rated', sortOrder: 3, isPremium: false },
      { name: 'Now Playing', slug: 'now-playing', sortOrder: 4, isPremium: false },
      { name: 'Upcoming', slug: 'upcoming', sortOrder: 5, isPremium: false },
      { name: 'Action', slug: 'action', sortOrder: 6, tmdbGenreId: 28, isPremium: false },
      { name: 'Comedy', slug: 'comedy', sortOrder: 7, tmdbGenreId: 35, isPremium: false },
      { name: 'Drama', slug: 'drama', sortOrder: 8, tmdbGenreId: 18, isPremium: false },
      { name: 'Horror', slug: 'horror', sortOrder: 9, tmdbGenreId: 27, isPremium: true },
      { name: 'Sci-Fi', slug: 'sci-fi', sortOrder: 10, tmdbGenreId: 878, isPremium: true },
      { name: 'Romance', slug: 'romance', sortOrder: 11, tmdbGenreId: 10749, isPremium: false },
      { name: 'Animation', slug: 'animation', sortOrder: 12, tmdbGenreId: 16, isPremium: false },
    ];

    await this.categoryModel.insertMany(defaults);
  }
}