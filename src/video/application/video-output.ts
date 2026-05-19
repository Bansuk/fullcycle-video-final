import { Rating, Video } from '../domain/video.entity';

export type VideoOutput = {
  id: string;
  title: string;
  description: string | null;
  year_launched: number | null;
  duration: number | null;
  rating: Rating | null;
  is_opened: boolean;
  is_published: boolean;
  categories_id: string[];
  genres_id: string[];
  cast_members_id: string[];
  created_at: Date;
};

export class VideoOutputMapper {
  static toOutput(entity: Video): VideoOutput {
    return {
      id: entity.id,
      title: entity.title,
      description: entity.description,
      year_launched: entity.year_launched,
      duration: entity.duration,
      rating: entity.rating,
      is_opened: entity.is_opened,
      is_published: entity.is_published,
      categories_id: Array.from(entity.categories_id),
      genres_id: Array.from(entity.genres_id),
      cast_members_id: Array.from(entity.cast_members_id),
      created_at: entity.created_at,
    };
  }
}
