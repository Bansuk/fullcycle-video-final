import { ISearchableRepository, SearchParams, SearchResult } from '../../shared/domain/repository/repository-interface';
import { Genre } from './genre.entity';

export type GenreFilter = {
  name?: string | null;
  categories_id?: string[] | null;
  is_active?: boolean | null;
};

export type GenreSearchParams = SearchParams<GenreFilter>;
export type GenreSearchResult = SearchResult<Genre, GenreFilter>;

export interface IGenreRepository
  extends ISearchableRepository<Genre, GenreFilter, GenreSearchResult> {}
