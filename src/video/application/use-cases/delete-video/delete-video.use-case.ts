import { IVideoRepository } from '../../../domain/video.repository';

export type DeleteVideoInput = { id: string };

export class DeleteVideoUseCase {
  constructor(private readonly videoRepo: IVideoRepository) {}

  async execute(input: DeleteVideoInput): Promise<void> {
    const entity = await this.videoRepo.findById(input.id);
    if (!entity) {
      throw new Error(`Video with id ${input.id} not found`);
    }
    await this.videoRepo.delete(input.id);
  }
}
