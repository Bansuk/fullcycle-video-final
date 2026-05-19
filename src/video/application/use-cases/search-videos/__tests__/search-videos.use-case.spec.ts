import 'reflect-metadata';
import { SearchVideosUseCase } from '../search-videos.use-case';
import { VideoInMemoryRepository } from '../../../../infra/db/in-memory/video-in-memory.repository';
import { Video } from '../../../../domain/video.entity';

describe('SearchVideosUseCase', () => {
  let useCase: SearchVideosUseCase;
  let repo: VideoInMemoryRepository;

  beforeEach(() => {
    repo = new VideoInMemoryRepository();
    useCase = new SearchVideosUseCase(repo);
  });

  it('should return all videos with defaults', async () => {
    await repo.insert(Video.create({ title: 'Video A' }));
    await repo.insert(Video.create({ title: 'Video B' }));

    const output = await useCase.execute({});
    expect(output.items).toHaveLength(2);
    expect(output.total).toBe(2);
    expect(output.current_page).toBe(1);
    expect(output.per_page).toBe(15);
  });

  it('should filter by title (case insensitive)', async () => {
    await repo.insert(Video.create({ title: 'Action Movie' }));
    await repo.insert(Video.create({ title: 'Drama Film' }));
    await repo.insert(Video.create({ title: 'Action Thriller' }));

    const output = await useCase.execute({ filter: { title: 'action' } });
    expect(output.items).toHaveLength(2);
  });

  it('should filter by categories_id', async () => {
    await repo.insert(Video.create({ title: 'V1', categories_id: new Set(['cat-1']) }));
    await repo.insert(Video.create({ title: 'V2', categories_id: new Set(['cat-2']) }));
    await repo.insert(Video.create({ title: 'V3' }));

    const output = await useCase.execute({ filter: { categories_id: ['cat-1'] } });
    expect(output.items).toHaveLength(1);
    expect(output.items[0].title).toBe('V1');
  });

  it('should filter by genres_id', async () => {
    await repo.insert(Video.create({ title: 'V1', genres_id: new Set(['gen-1']) }));
    await repo.insert(Video.create({ title: 'V2', genres_id: new Set(['gen-2']) }));

    const output = await useCase.execute({ filter: { genres_id: ['gen-1'] } });
    expect(output.items).toHaveLength(1);
    expect(output.items[0].title).toBe('V1');
  });

  it('should filter by cast_members_id', async () => {
    await repo.insert(Video.create({ title: 'V1', cast_members_id: new Set(['cast-1']) }));
    await repo.insert(Video.create({ title: 'V2', cast_members_id: new Set(['cast-2']) }));

    const output = await useCase.execute({ filter: { cast_members_id: ['cast-1'] } });
    expect(output.items).toHaveLength(1);
    expect(output.items[0].title).toBe('V1');
  });

  it('should apply simultaneous filters (AND logic)', async () => {
    await repo.insert(Video.create({
      title: 'Action Movie',
      categories_id: new Set(['cat-1']),
      genres_id: new Set(['gen-1']),
    }));
    await repo.insert(Video.create({
      title: 'Action Film',
      categories_id: new Set(['cat-1']),
      genres_id: new Set(['gen-2']),
    }));
    await repo.insert(Video.create({
      title: 'Drama',
      categories_id: new Set(['cat-2']),
    }));

    const output = await useCase.execute({
      filter: { title: 'action', categories_id: ['cat-1'], genres_id: ['gen-1'] },
    });
    expect(output.items).toHaveLength(1);
    expect(output.items[0].title).toBe('Action Movie');
  });

  it('should paginate results', async () => {
    for (let i = 0; i < 20; i++) {
      await repo.insert(Video.create({ title: `Video ${i}` }));
    }

    const output = await useCase.execute({ page: 2, per_page: 5 });
    expect(output.items).toHaveLength(5);
    expect(output.current_page).toBe(2);
    expect(output.last_page).toBe(4);
  });

  it('should sort by title ascending', async () => {
    await repo.insert(Video.create({ title: 'C Movie' }));
    await repo.insert(Video.create({ title: 'A Movie' }));
    await repo.insert(Video.create({ title: 'B Movie' }));

    const output = await useCase.execute({ sort: 'title', sort_dir: 'asc' });
    expect(output.items[0].title).toBe('A Movie');
    expect(output.items[1].title).toBe('B Movie');
    expect(output.items[2].title).toBe('C Movie');
  });
});
