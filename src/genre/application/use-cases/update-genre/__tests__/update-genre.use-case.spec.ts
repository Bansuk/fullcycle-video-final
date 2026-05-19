import 'reflect-metadata';
import { UpdateGenreUseCase } from '../update-genre.use-case';
import { GenreInMemoryRepository } from '../../../../infra/db/in-memory/genre-in-memory.repository';
import { Genre } from '../../../../domain/genre.entity';

describe('UpdateGenreUseCase', () => {
  let useCase: UpdateGenreUseCase;
  let repo: GenreInMemoryRepository;

  beforeEach(() => {
    repo = new GenreInMemoryRepository();
    useCase = new UpdateGenreUseCase(repo);
  });

  it('should update name', async () => {
    const genre = Genre.create({ name: 'Action' });
    await repo.insert(genre);

    const output = await useCase.execute({ id: genre.id, name: 'Drama' });
    expect(output.name).toBe('Drama');
  });

  it('should deactivate a genre', async () => {
    const genre = Genre.create({ name: 'Action' });
    await repo.insert(genre);

    const output = await useCase.execute({ id: genre.id, is_active: false });
    expect(output.is_active).toBe(false);
  });

  it('should activate a genre', async () => {
    const genre = Genre.create({ name: 'Action', is_active: false });
    await repo.insert(genre);

    const output = await useCase.execute({ id: genre.id, is_active: true });
    expect(output.is_active).toBe(true);
  });

  it('should update categories_id', async () => {
    const genre = Genre.create({ name: 'Action', categories_id: new Set(['cat-1']) });
    await repo.insert(genre);

    const output = await useCase.execute({ id: genre.id, categories_id: ['cat-2', 'cat-3'] });
    expect(output.categories_id).toEqual(expect.arrayContaining(['cat-2', 'cat-3']));
    expect(output.categories_id).not.toContain('cat-1');
  });

  it('should throw if genre not found', async () => {
    await expect(useCase.execute({ id: 'non-existent' })).rejects.toThrow(
      'Genre with id non-existent not found',
    );
  });
});
