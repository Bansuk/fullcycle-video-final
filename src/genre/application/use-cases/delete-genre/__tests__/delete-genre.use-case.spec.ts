import 'reflect-metadata';
import { DeleteGenreUseCase } from '../delete-genre.use-case';
import { GenreInMemoryRepository } from '../../../../infra/db/in-memory/genre-in-memory.repository';
import { Genre } from '../../../../domain/genre.entity';

describe('DeleteGenreUseCase', () => {
  let useCase: DeleteGenreUseCase;
  let repo: GenreInMemoryRepository;

  beforeEach(() => {
    repo = new GenreInMemoryRepository();
    useCase = new DeleteGenreUseCase(repo);
  });

  it('should delete an existing genre', async () => {
    const genre = Genre.create({ name: 'Action' });
    await repo.insert(genre);

    await expect(useCase.execute({ id: genre.id })).resolves.toBeUndefined();
    const found = await repo.findById(genre.id);
    expect(found).toBeNull();
  });

  it('should throw if genre not found', async () => {
    await expect(useCase.execute({ id: 'non-existent' })).rejects.toThrow(
      'Genre with id non-existent not found',
    );
  });
});
