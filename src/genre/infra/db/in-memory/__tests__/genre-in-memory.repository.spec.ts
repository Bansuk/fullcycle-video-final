import 'reflect-metadata';
import { GenreInMemoryRepository } from '../genre-in-memory.repository';
import { Genre } from '../../../../domain/genre.entity';
import { SearchParams } from '../../../../../shared/domain/repository/repository-interface';

describe('GenreInMemoryRepository', () => {
  let repo: GenreInMemoryRepository;

  beforeEach(() => {
    repo = new GenreInMemoryRepository();
  });

  it('should insert and find by id', async () => {
    const genre = Genre.create({ name: 'Action' });
    await repo.insert(genre);
    const found = await repo.findById(genre.id);
    expect(found).not.toBeNull();
    expect(found!.name).toBe('Action');
  });

  it('should return null when not found', async () => {
    const found = await repo.findById('non-existent');
    expect(found).toBeNull();
  });

  it('should find all genres', async () => {
    await repo.insert(Genre.create({ name: 'Action' }));
    await repo.insert(Genre.create({ name: 'Drama' }));
    const all = await repo.findAll();
    expect(all).toHaveLength(2);
  });

  it('should update a genre', async () => {
    const genre = Genre.create({ name: 'Action' });
    await repo.insert(genre);
    genre.changeName('Horror');
    await repo.update(genre);
    const found = await repo.findById(genre.id);
    expect(found!.name).toBe('Horror');
  });

  it('should throw on update of non-existent genre', async () => {
    const genre = Genre.create({ name: 'Action' });
    await expect(repo.update(genre)).rejects.toThrow();
  });

  it('should delete a genre', async () => {
    const genre = Genre.create({ name: 'Action' });
    await repo.insert(genre);
    await repo.delete(genre.id);
    const found = await repo.findById(genre.id);
    expect(found).toBeNull();
  });

  it('should throw on delete of non-existent genre', async () => {
    await expect(repo.delete('non-existent')).rejects.toThrow();
  });

  it('should search with no filter returns all', async () => {
    await repo.insert(Genre.create({ name: 'Action' }));
    await repo.insert(Genre.create({ name: 'Drama' }));
    const result = await repo.search(new SearchParams());
    expect(result.total).toBe(2);
  });

  it('should filter by name (case insensitive)', async () => {
    await repo.insert(Genre.create({ name: 'Action' }));
    await repo.insert(Genre.create({ name: 'Drama' }));
    const result = await repo.search(new SearchParams({ filter: { name: 'ACTION' } }));
    expect(result.total).toBe(1);
    expect(result.items[0].name).toBe('Action');
  });

  it('should filter by categories_id', async () => {
    await repo.insert(Genre.create({ name: 'Action', categories_id: new Set(['cat-1']) }));
    await repo.insert(Genre.create({ name: 'Drama', categories_id: new Set(['cat-2']) }));
    const result = await repo.search(new SearchParams({ filter: { categories_id: ['cat-1'] } }));
    expect(result.total).toBe(1);
    expect(result.items[0].name).toBe('Action');
  });

  it('should filter by is_active', async () => {
    await repo.insert(Genre.create({ name: 'Action', is_active: true }));
    await repo.insert(Genre.create({ name: 'Drama', is_active: false }));
    const result = await repo.search(new SearchParams({ filter: { is_active: false } }));
    expect(result.total).toBe(1);
    expect(result.items[0].name).toBe('Drama');
  });

  it('should sort by name', async () => {
    await repo.insert(Genre.create({ name: 'Comedy' }));
    await repo.insert(Genre.create({ name: 'Action' }));
    const result = await repo.search(new SearchParams({ sort: 'name', sort_dir: 'asc' }));
    expect(result.items[0].name).toBe('Action');
  });

  it('should paginate results', async () => {
    for (let i = 0; i < 20; i++) {
      await repo.insert(Genre.create({ name: `Genre ${i}` }));
    }
    const result = await repo.search(new SearchParams({ page: 2, per_page: 5 }));
    expect(result.items).toHaveLength(5);
    expect(result.current_page).toBe(2);
  });
});
