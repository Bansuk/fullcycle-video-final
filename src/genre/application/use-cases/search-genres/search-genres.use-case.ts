import { IGenreRepository, GenreFilter } from '../../../domain/genre.repository';
import { SearchParams, SortDirection } from '../../../../shared/domain/repository/repository-interface';
import { GenreOutput, GenreOutputMapper } from '../../genre-output';

export type SearchGenresInput = {
  page?: number;
  per_page?: number;
  sort?: string | null;
  sort_dir?: SortDirection | null;
  filter?: GenreFilter | null;
};

export type SearchGenresOutput = {
  items: GenreOutput[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
  sort: string | null;
  sort_dir: SortDirection | null;
  filter: GenreFilter | null;
};

export class SearchGenresUseCase {
  constructor(private readonly genreRepo: IGenreRepository) {}

  async execute(input: SearchGenresInput): Promise<SearchGenresOutput> {
    const params = new SearchParams<GenreFilter>(input);
    const result = await this.genreRepo.search(params);

    return {
      items: result.items.map(GenreOutputMapper.toOutput),
      total: result.total,
      current_page: result.current_page,
      per_page: result.per_page,
      last_page: result.last_page,
      sort: result.sort,
      sort_dir: result.sort_dir,
      filter: result.filter,
    };
  }
}
