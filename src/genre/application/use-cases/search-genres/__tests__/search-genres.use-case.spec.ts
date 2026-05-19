import 'reflect-metadata';
import { SearchGenresUseCase } from '../search-genres.use-case';
import { GenreInMemoryRepository } from '../../../../infra/db/in-memory/genre-in-memory.repository';
import { Genre } from '../../../../domain/genre.entity';

describe('SearchGenresUseCase', () => {
  let useCase: SearchGenresUseCase;
  let repo: GenreInMemoryRepository;

  beforeEach(() => {
    repo = new GenreInMemoryRepository();
    useCase = new SearchGenresUseCase(repo);
  });

  it('should return all genres with defaults', async () => {
    await repo.insert(Genre.create({ name: 'Action' }));
    await repo.insert(Genre.create({ name: 'Drama' }));

    const output = await useCase.execute({});
    expect(output.items).toHaveLength(2);
    expect(output.total).toBe(2);
    expect(output.current_page).toBe(1);
    expect(output.per_page).toBe(15);
  });

  it('should filter by name', async () => {
    await repo.insert(Genre.create({ name: 'Action' }));
    await repo.insert(Genre.create({ name: 'Drama' }));
    await repo.insert(Genre.create({ name: 'Action Comedy' }));

    const output = await useCase.execute({ filter: { name: 'action' } });
    expect(output.items).toHaveLength(2);
  });

  it('should filter by categories_id', async () => {
    await repo.insert(Genre.create({ name: 'Action', categories_id: new Set(['cat-1']) }));
    await repo.insert(Genre.create({ name: 'Drama', categories_id: new Set(['cat-2']) }));
    await repo.insert(Genre.create({ name: 'Comedy' }));

    const output = await useCase.execute({ filter: { categories_id: ['cat-1'] } });
    expect(output.items).toHaveLength(1);
    expect(output.items[0].name).toBe('Action');
  });

  it('should filter by is_active', async () => {
    await repo.insert(Genre.create({ name: 'Action', is_active: true }));
    await repo.insert(Genre.create({ name: 'Drama', is_active: false }));

    const output = await useCase.execute({ filter: { is_active: false } });
    expect(output.items).toHaveLength(1);
    expect(output.items[0].name).toBe('Drama');
  });

  it('should paginate results', async () => {
    for (let i = 0; i < 20; i++) {
      await repo.insert(Genre.create({ name: `Genre ${i}` }));
    }

    const output = await useCase.execute({ page: 2, per_page: 10 });
    expect(output.items).toHaveLength(10);
    expect(output.current_page).toBe(2);
    expect(output.last_page).toBe(2);
  });

  it('should sort by name ascending', async () => {
    await repo.insert(Genre.create({ name: 'Comedy' }));
    await repo.insert(Genre.create({ name: 'Action' }));
    await repo.insert(Genre.create({ name: 'Drama' }));

    const output = await useCase.execute({ sort: 'name', sort_dir: 'asc' });
    expect(output.items[0].name).toBe('Action');
    expect(output.items[1].name).toBe('Comedy');
    expect(output.items[2].name).toBe('Drama');
  });
});
