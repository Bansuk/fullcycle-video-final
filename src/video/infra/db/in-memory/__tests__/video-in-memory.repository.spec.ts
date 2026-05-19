import 'reflect-metadata';
import { VideoInMemoryRepository } from '../video-in-memory.repository';
import { Video } from '../../../../domain/video.entity';
import { SearchParams } from '../../../../../shared/domain/repository/repository-interface';

describe('VideoInMemoryRepository', () => {
  let repo: VideoInMemoryRepository;

  beforeEach(() => {
    repo = new VideoInMemoryRepository();
  });

  it('should insert and find by id', async () => {
    const video = Video.create({ title: 'Test Video' });
    await repo.insert(video);
    const found = await repo.findById(video.id);
    expect(found).not.toBeNull();
    expect(found!.title).toBe('Test Video');
  });

  it('should return null when not found', async () => {
    const found = await repo.findById('non-existent');
    expect(found).toBeNull();
  });

  it('should find all videos', async () => {
    await repo.insert(Video.create({ title: 'Video A' }));
    await repo.insert(Video.create({ title: 'Video B' }));
    const all = await repo.findAll();
    expect(all).toHaveLength(2);
  });

  it('should update a video', async () => {
    const video = Video.create({ title: 'Old Title' });
    await repo.insert(video);
    video.changeTitle('New Title');
    await repo.update(video);
    const found = await repo.findById(video.id);
    expect(found!.title).toBe('New Title');
  });

  it('should throw on update of non-existent video', async () => {
    const video = Video.create({ title: 'Test' });
    await expect(repo.update(video)).rejects.toThrow();
  });

  it('should delete a video', async () => {
    const video = Video.create({ title: 'Test' });
    await repo.insert(video);
    await repo.delete(video.id);
    const found = await repo.findById(video.id);
    expect(found).toBeNull();
  });

  it('should throw on delete of non-existent video', async () => {
    await expect(repo.delete('non-existent')).rejects.toThrow();
  });

  it('should search with no filter returns all', async () => {
    await repo.insert(Video.create({ title: 'Video A' }));
    await repo.insert(Video.create({ title: 'Video B' }));
    const result = await repo.search(new SearchParams());
    expect(result.total).toBe(2);
  });

  it('should filter by title (case insensitive)', async () => {
    await repo.insert(Video.create({ title: 'Action Movie' }));
    await repo.insert(Video.create({ title: 'Drama Film' }));
    const result = await repo.search(new SearchParams({ filter: { title: 'ACTION' } }));
    expect(result.total).toBe(1);
    expect(result.items[0].title).toBe('Action Movie');
  });

  it('should filter by categories_id', async () => {
    await repo.insert(Video.create({ title: 'V1', categories_id: new Set(['cat-1']) }));
    await repo.insert(Video.create({ title: 'V2', categories_id: new Set(['cat-2']) }));
    const result = await repo.search(new SearchParams({ filter: { categories_id: ['cat-1'] } }));
    expect(result.total).toBe(1);
  });

  it('should filter by genres_id', async () => {
    await repo.insert(Video.create({ title: 'V1', genres_id: new Set(['gen-1']) }));
    await repo.insert(Video.create({ title: 'V2', genres_id: new Set(['gen-2']) }));
    const result = await repo.search(new SearchParams({ filter: { genres_id: ['gen-1'] } }));
    expect(result.total).toBe(1);
  });

  it('should filter by cast_members_id', async () => {
    await repo.insert(Video.create({ title: 'V1', cast_members_id: new Set(['cast-1']) }));
    await repo.insert(Video.create({ title: 'V2', cast_members_id: new Set(['cast-2']) }));
    const result = await repo.search(new SearchParams({ filter: { cast_members_id: ['cast-1'] } }));
    expect(result.total).toBe(1);
  });

  it('should apply simultaneous filters', async () => {
    await repo.insert(Video.create({
      title: 'Action',
      categories_id: new Set(['cat-1']),
      genres_id: new Set(['gen-1']),
      cast_members_id: new Set(['cast-1']),
    }));
    await repo.insert(Video.create({
      title: 'Action 2',
      categories_id: new Set(['cat-2']),
    }));

    const result = await repo.search(new SearchParams({
      filter: { title: 'action', categories_id: ['cat-1'] },
    }));
    expect(result.total).toBe(1);
  });

  it('should sort by title', async () => {
    await repo.insert(Video.create({ title: 'C' }));
    await repo.insert(Video.create({ title: 'A' }));
    const result = await repo.search(new SearchParams({ sort: 'title', sort_dir: 'asc' }));
    expect(result.items[0].title).toBe('A');
  });

  it('should paginate', async () => {
    for (let i = 0; i < 20; i++) {
      await repo.insert(Video.create({ title: `Video ${i}` }));
    }
    const result = await repo.search(new SearchParams({ page: 2, per_page: 5 }));
    expect(result.items).toHaveLength(5);
    expect(result.current_page).toBe(2);
  });
});
