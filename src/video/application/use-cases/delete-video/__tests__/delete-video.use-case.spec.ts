import 'reflect-metadata';
import { DeleteVideoUseCase } from '../delete-video.use-case';
import { VideoInMemoryRepository } from '../../../../infra/db/in-memory/video-in-memory.repository';
import { Video } from '../../../../domain/video.entity';

describe('DeleteVideoUseCase', () => {
  let useCase: DeleteVideoUseCase;
  let repo: VideoInMemoryRepository;

  beforeEach(() => {
    repo = new VideoInMemoryRepository();
    useCase = new DeleteVideoUseCase(repo);
  });

  it('should delete an existing video', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);

    await expect(useCase.execute({ id: video.id })).resolves.toBeUndefined();
    const found = await repo.findById(video.id);
    expect(found).toBeNull();
  });

  it('should throw if video not found', async () => {
    await expect(useCase.execute({ id: 'non-existent' })).rejects.toThrow(
      'Video with id non-existent not found',
    );
  });
});
