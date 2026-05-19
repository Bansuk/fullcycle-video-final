import { Genre } from '../../../domain/genre.entity';
import { IGenreRepository } from '../../../domain/genre.repository';
import { GenreOutput, GenreOutputMapper } from '../../genre-output';

export type CreateGenreInput = {
  name: string;
  is_active?: boolean;
  categories_id?: string[];
};

export type CreateGenreOutput = GenreOutput;

export class CreateGenreUseCase {
  constructor(private readonly genreRepo: IGenreRepository) {}

  async execute(input: CreateGenreInput): Promise<CreateGenreOutput> {
    const entity = Genre.create({
      name: input.name,
      is_active: input.is_active,
      categories_id: input.categories_id ? new Set(input.categories_id) : undefined,
    });
    await this.genreRepo.insert(entity);
    return GenreOutputMapper.toOutput(entity);
  }
}
