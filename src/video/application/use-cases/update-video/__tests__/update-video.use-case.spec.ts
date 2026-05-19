import 'reflect-metadata';
import { UpdateVideoUseCase } from '../update-video.use-case';
import { VideoInMemoryRepository } from '../../../../infra/db/in-memory/video-in-memory.repository';
import { Rating, Video } from '../../../../domain/video.entity';

describe('UpdateVideoUseCase', () => {
  let useCase: UpdateVideoUseCase;
  let repo: VideoInMemoryRepository;

  beforeEach(() => {
    repo = new VideoInMemoryRepository();
    useCase = new UpdateVideoUseCase(repo);
  });

  it('should update the title', async () => {
    const video = Video.create({ title: 'Old Title' });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id, title: 'New Title' });
    expect(output.title).toBe('New Title');
  });

  it('should update description', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id, description: 'New desc' });
    expect(output.description).toBe('New desc');
  });

  it('should update year_launched', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id, year_launched: 2022 });
    expect(output.year_launched).toBe(2022);
  });

  it('should update rating', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id, rating: Rating.R18 });
    expect(output.rating).toBe(Rating.R18);
  });

  it('should publish a video', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id, is_published: true });
    expect(output.is_published).toBe(true);
  });

  it('should unpublish a video', async () => {
    const video = Video.create({ title: 'Test', is_published: true });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id, is_published: false });
    expect(output.is_published).toBe(false);
  });

  it('should mark video as opened', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);

    const output = await useCase.execute({ id: video.id, is_opened: true });
    expect(output.is_opened).toBe(true);
  });

  it('should sync categories, genres, cast members', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);

    const output = await useCase.execute({
      id: video.id,
      categories_id: ['cat-1'],
      genres_id: ['gen-1'],
      cast_members_id: ['cast-1'],
    });

    expect(output.categories_id).toContain('cat-1');
    expect(output.genres_id).toContain('gen-1');
    expect(output.cast_members_id).toContain('cast-1');
  });

  it('should throw if video not found', async () => {
    await expect(useCase.execute({ id: 'non-existent' })).rejects.toThrow(
      'Video with id non-existent not found',
    );
  });
});
