import 'reflect-metadata';
import { CreateVideoUseCase } from '../create-video.use-case';
import { VideoInMemoryRepository } from '../../../../infra/db/in-memory/video-in-memory.repository';
import { Rating } from '../../../../domain/video.entity';

describe('CreateVideoUseCase', () => {
  let useCase: CreateVideoUseCase;
  let repo: VideoInMemoryRepository;

  beforeEach(() => {
    repo = new VideoInMemoryRepository();
    useCase = new CreateVideoUseCase(repo);
  });

  it('should create a video with title only', async () => {
    const output = await useCase.execute({ title: 'My Video' });
    expect(output.id).toBeDefined();
    expect(output.title).toBe('My Video');
    expect(output.description).toBeNull();
    expect(output.is_published).toBe(false);
    expect(output.categories_id).toEqual([]);
  });

  it('should create a video with all fields', async () => {
    const output = await useCase.execute({
      title: 'Full Video',
      description: 'A great movie',
      year_launched: 2023,
      duration: 120,
      rating: Rating.R14,
      is_opened: true,
      is_published: false,
      categories_id: ['cat-1'],
      genres_id: ['gen-1'],
      cast_members_id: ['cast-1'],
    });

    expect(output.title).toBe('Full Video');
    expect(output.year_launched).toBe(2023);
    expect(output.duration).toBe(120);
    expect(output.rating).toBe(Rating.R14);
    expect(output.is_opened).toBe(true);
    expect(output.categories_id).toContain('cat-1');
    expect(output.genres_id).toContain('gen-1');
    expect(output.cast_members_id).toContain('cast-1');
  });

  it('should throw for invalid title', async () => {
    await expect(useCase.execute({ title: '' })).rejects.toThrow();
  });

  it('should persist the video', async () => {
    const output = await useCase.execute({ title: 'Test Video' });
    const found = await repo.findById(output.id);
    expect(found).not.toBeNull();
    expect(found!.title).toBe('Test Video');
  });
});
