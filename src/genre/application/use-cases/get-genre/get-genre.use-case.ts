import { IGenreRepository } from '../../../domain/genre.repository';
import { GenreOutput, GenreOutputMapper } from '../../genre-output';

export type GetGenreInput = { id: string };
export type GetGenreOutput = GenreOutput;

export class GetGenreUseCase {
  constructor(private readonly genreRepo: IGenreRepository) {}

  async execute(input: GetGenreInput): Promise<GetGenreOutput> {
    const entity = await this.genreRepo.findById(input.id);
    if (!entity) {
      throw new Error(`Genre with id ${input.id} not found`);
    }
    return GenreOutputMapper.toOutput(entity);
  }
}
