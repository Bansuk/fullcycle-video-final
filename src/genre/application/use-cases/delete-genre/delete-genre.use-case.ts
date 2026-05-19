import { IGenreRepository } from '../../../domain/genre.repository';

export type DeleteGenreInput = { id: string };

export class DeleteGenreUseCase {
  constructor(private readonly genreRepo: IGenreRepository) {}

  async execute(input: DeleteGenreInput): Promise<void> {
    const entity = await this.genreRepo.findById(input.id);
    if (!entity) {
      throw new Error(`Genre with id ${input.id} not found`);
    }
    await this.genreRepo.delete(input.id);
  }
}
