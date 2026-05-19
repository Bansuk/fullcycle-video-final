import 'reflect-metadata';
import { GetVideoUseCase } from '../get-video.use-case';
import { VideoInMemoryRepository } from '../../../../infra/db/in-memory/video-in-memory.repository';
import { Video } from '../../../../domain/video.entity';

describe('GetVideoUseCase', () => {
  let useCase: GetVideoUseCase;
  let repo: VideoInMemoryRepository;

  beforeEach(() => {
    repo = new VideoInMemoryRepository();
    useCase = new GetVideoUseCase(repo);
  });

  it('should return a video by id', async () => {
    const video = Video.create({ title: 'My Video', categories_id: new Set(['cat-1']) });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id });
    expect(output.id).toBe(video.id);
    expect(output.title).toBe('My Video');
    expect(output.categories_id).toContain('cat-1');
  });

  it('should throw if video not found', async () => {
    await expect(useCase.execute({ id: 'non-existent' })).rejects.toThrow(
      'Video with id non-existent not found',
    );
  });
});
