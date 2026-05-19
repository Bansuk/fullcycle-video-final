import { InMemorySearchableRepository } from '../../../../shared/domain/repository/in-memory.repository';
import { SearchParams, SearchResult } from '../../../../shared/domain/repository/repository-interface';
import { Genre } from '../../../domain/genre.entity';
import { GenreFilter, IGenreRepository } from '../../../domain/genre.repository';

export class GenreInMemoryRepository
  extends InMemorySearchableRepository<Genre, GenreFilter>
  implements IGenreRepository
{
  sortableFields = ['name', 'created_at'];

  protected async applyFilter(
    items: Genre[],
    filter: GenreFilter | null,
  ): Promise<Genre[]> {
    if (!filter) return items;

    return items.filter(item => {
      const nameMatch = filter.name
        ? item.name.toLowerCase().includes(filter.name.toLowerCase())
        : true;

      const categoryMatch =
        filter.categories_id && filter.categories_id.length > 0
          ? filter.categories_id.some(id => item.categories_id.has(id))
          : true;

      const activeMatch =
        filter.is_active !== undefined && filter.is_active !== null
          ? item.is_active === filter.is_active
          : true;

      return nameMatch && categoryMatch && activeMatch;
    });
  }

  async search(
    params: SearchParams<GenreFilter>,
  ): Promise<SearchResult<Genre, GenreFilter>> {
    return super.search(params);
  }
}
