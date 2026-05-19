import { Rating, Video } from '../../../domain/video.entity';
import { IVideoRepository } from '../../../domain/video.repository';
import { VideoOutput, VideoOutputMapper } from '../../video-output';

export type CreateVideoInput = {
  title: string;
  description?: string | null;
  year_launched?: number | null;
  duration?: number | null;
  rating?: Rating | null;
  is_opened?: boolean;
  is_published?: boolean;
  categories_id?: string[];
  genres_id?: string[];
  cast_members_id?: string[];
};

export type CreateVideoOutput = VideoOutput;

export class CreateVideoUseCase {
  constructor(private readonly videoRepo: IVideoRepository) {}

  async execute(input: CreateVideoInput): Promise<CreateVideoOutput> {
    const entity = Video.create({
      title: input.title,
      description: input.description,
      year_launched: input.year_launched,
      duration: input.duration,
      rating: input.rating,
      is_opened: input.is_opened,
      is_published: input.is_published,
      categories_id: input.categories_id ? new Set(input.categories_id) : undefined,
      genres_id: input.genres_id ? new Set(input.genres_id) : undefined,
      cast_members_id: input.cast_members_id ? new Set(input.cast_members_id) : undefined,
    });
    await this.videoRepo.insert(entity);
    return VideoOutputMapper.toOutput(entity);
  }
}
