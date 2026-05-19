import 'reflect-metadata';
import { CreateGenreUseCase } from '../create-genre.use-case';
import { GenreInMemoryRepository } from '../../../../infra/db/in-memory/genre-in-memory.repository';

describe('CreateGenreUseCase', () => {
  let useCase: CreateGenreUseCase;
  let repo: GenreInMemoryRepository;

  beforeEach(() => {
    repo = new GenreInMemoryRepository();
    useCase = new CreateGenreUseCase(repo);
  });

  it('should create a genre with name only', async () => {
    const output = await useCase.execute({ name: 'Action' });
    expect(output.id).toBeDefined();
    expect(output.name).toBe('Action');
    expect(output.is_active).toBe(true);
    expect(output.categories_id).toEqual([]);
    expect(output.created_at).toBeInstanceOf(Date);
  });

  it('should create a genre with all fields', async () => {
    const output = await useCase.execute({
      name: 'Drama',
      is_active: false,
      categories_id: ['cat-1', 'cat-2'],
    });
    expect(output.name).toBe('Drama');
    expect(output.is_active).toBe(false);
    expect(output.categories_id).toEqual(expect.arrayContaining(['cat-1', 'cat-2']));
  });

  it('should throw for invalid name', async () => {
    await expect(useCase.execute({ name: '' })).rejects.toThrow();
  });

  it('should persist the genre in repository', async () => {
    const output = await useCase.execute({ name: 'Comedy' });
    const found = await repo.findById(output.id);
    expect(found).not.toBeNull();
    expect(found!.name).toBe('Comedy');
  });
});
