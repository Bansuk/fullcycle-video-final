import { Rating } from '../../../domain/video.entity';
import { IVideoRepository } from '../../../domain/video.repository';
import { VideoOutput, VideoOutputMapper } from '../../video-output';

export type UpdateVideoInput = {
  id: string;
  title?: string;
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

export type UpdateVideoOutput = VideoOutput;

export class UpdateVideoUseCase {
  constructor(private readonly videoRepo: IVideoRepository) {}

  async execute(input: UpdateVideoInput): Promise<UpdateVideoOutput> {
    const entity = await this.videoRepo.findById(input.id);
    if (!entity) {
      throw new Error(`Video with id ${input.id} not found`);
    }

    if (input.title !== undefined) entity.changeTitle(input.title);
    if ('description' in input) entity.changeDescription(input.description ?? null);
    if ('year_launched' in input) entity.changeYearLaunched(input.year_launched ?? null);
    if ('duration' in input) entity.changeDuration(input.duration ?? null);
    if ('rating' in input) entity.changeRating(input.rating ?? null);
    if (input.is_opened === true) entity.markAsOpened();
    else if (input.is_opened === false) entity.markAsClosed();
    if (input.is_published === true) entity.publish();
    else if (input.is_published === false) entity.unpublish();
    if (input.categories_id !== undefined) entity.syncCategoriesId(input.categories_id);
    if (input.genres_id !== undefined) entity.syncGenresId(input.genres_id);
    if (input.cast_members_id !== undefined) entity.syncCastMembersId(input.cast_members_id);

    await this.videoRepo.update(entity);
    return VideoOutputMapper.toOutput(entity);
  }
}
