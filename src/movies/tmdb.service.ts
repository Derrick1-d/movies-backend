import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class TmdbService {
  private readonly logger = new Logger(TmdbService.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly imageBase: string;

  constructor(private config: ConfigService) {
    this.baseUrl = config.get<string>('TMDB_BASE_URL', 'https://api.themoviedb.org/3');
    this.apiKey = config.get<string>('TMDB_API_KEY') ?? '';
    this.imageBase = config.get<string>('TMDB_IMAGE_BASE_URL', 'https://image.tmdb.org/t/p');
  }

  private async get(path: string, params: Record<string, any> = {}) {
    try {
      const res = await axios.get(`${this.baseUrl}${path}`, {
        params: { api_key: this.apiKey, ...params },
      });
      return res.data;
    } catch (err) {
      this.logger.error(`TMDB error: ${err.message}`);
      throw err;
    }
  }

  async getTrending(mediaType = 'movie', timeWindow = 'week', page = 1) {
    return this.get(`/trending/${mediaType}/${timeWindow}`, { page });
  }

  async getPopular(page = 1) {
    return this.get('/movie/popular', { page });
  }

  async getTopRated(page = 1) {
    return this.get('/movie/top_rated', { page });
  }

  async getNowPlaying(page = 1) {
    return this.get('/movie/now_playing', { page });
  }

  async getUpcoming(page = 1) {
    return this.get('/movie/upcoming', { page });
  }

  async getByGenre(genreId: number, page = 1) {
    return this.get('/discover/movie', {
      with_genres: genreId,
      sort_by: 'popularity.desc',
      page,
    });
  }

  async getMovieDetails(movieId: number) {
    return this.get(`/movie/${movieId}`, {
      append_to_response: 'credits,videos,similar,recommendations',
    });
  }

  async searchMovies(query: string, page = 1) {
    return this.get('/search/movie', { query, page });
  }

  async getGenres() {
    return this.get('/genre/movie/list');
  }

  async getTvShows(category = 'popular', page = 1) {
    return this.get(`/tv/${category}`, { page });
  }

  imageUrl(path: string, size = 'w500'): string | null {
    if (!path) return null;
    return `${this.imageBase}/${size}${path}`;
  }
}