import 'reflect-metadata';
import { GetGenreUseCase } from '../get-genre.use-case';
import { GenreInMemoryRepository } from '../../../../infra/db/in-memory/genre-in-memory.repository';
import { Genre } from '../../../../domain/genre.entity';

describe('GetGenreUseCase', () => {
  let useCase: GetGenreUseCase;
  let repo: GenreInMemoryRepository;

  beforeEach(() => {
    repo = new GenreInMemoryRepository();
    useCase = new GetGenreUseCase(repo);
  });

  it('should return a genre by id', async () => {
    const genre = Genre.create({ name: 'Action', categories_id: new Set(['cat-1']) });
    await repo.insert(genre);

    const output = await useCase.execute({ id: genre.id });
    expect(output.id).toBe(genre.id);
    expect(output.name).toBe('Action');
    expect(output.categories_id).toContain('cat-1');
  });

  it('should throw if genre not found', async () => {
    await expect(useCase.execute({ id: 'non-existent' })).rejects.toThrow(
      'Genre with id non-existent not found',
    );
  });
});
