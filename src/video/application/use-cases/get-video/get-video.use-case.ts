import { IVideoRepository } from '../../../domain/video.repository';
import { VideoOutput, VideoOutputMapper } from '../../video-output';

export type GetVideoInput = { id: string };
export type GetVideoOutput = VideoOutput;

export class GetVideoUseCase {
  constructor(private readonly videoRepo: IVideoRepository) {}

  async execute(input: GetVideoInput): Promise<GetVideoOutput> {
    const entity = await this.videoRepo.findById(input.id);
    if (!entity) {
      throw new Error(`Video with id ${input.id} not found`);
    }
    return VideoOutputMapper.toOutput(entity);
  }
}
