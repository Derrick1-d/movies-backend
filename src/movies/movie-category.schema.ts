import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MovieCategoryDocument = MovieCategory & Document;

@Schema({ timestamps: true })
export class MovieCategory {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  slug: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ default: null })
  tmdbGenreId: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isPremium: boolean;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ default: null })
  icon: string;
}

export const MovieCategorySchema = SchemaFactory.createForClass(MovieCategory);
