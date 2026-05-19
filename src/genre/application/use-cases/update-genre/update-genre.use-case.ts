import { IGenreRepository } from '../../../domain/genre.repository';
import { GenreOutput, GenreOutputMapper } from '../../genre-output';

export type UpdateGenreInput = {
  id: string;
  name?: string;
  is_active?: boolean;
  categories_id?: string[];
};

export type UpdateGenreOutput = GenreOutput;

export class UpdateGenreUseCase {
  constructor(private readonly genreRepo: IGenreRepository) {}

  async execute(input: UpdateGenreInput): Promise<UpdateGenreOutput> {
    const entity = await this.genreRepo.findById(input.id);
    if (!entity) {
      throw new Error(`Genre with id ${input.id} not found`);
    }

    if (input.name !== undefined) {
      entity.changeName(input.name);
    }
    if (input.is_active === true) {
      entity.activate();
    } else if (input.is_active === false) {
      entity.deactivate();
    }
    if (input.categories_id !== undefined) {
      entity.syncCategoriesId(input.categories_id);
    }

    await this.genreRepo.update(entity);
    return GenreOutputMapper.toOutput(entity);
  }
}
