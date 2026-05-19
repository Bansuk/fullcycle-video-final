import { InMemorySearchableRepository } from '../../../../shared/domain/repository/in-memory.repository';
import { SearchParams, SearchResult } from '../../../../shared/domain/repository/repository-interface';
import { Video } from '../../../domain/video.entity';
import { VideoFilter, IVideoRepository } from '../../../domain/video.repository';

export class VideoInMemoryRepository
  extends InMemorySearchableRepository<Video, VideoFilter>
  implements IVideoRepository
{
  sortableFields = ['title', 'created_at'];

  protected async applyFilter(
    items: Video[],
    filter: VideoFilter | null,
  ): Promise<Video[]> {
    if (!filter) return items;

    return items.filter(item => {
      const titleMatch = filter.title
        ? item.title.toLowerCase().includes(filter.title.toLowerCase())
        : true;

      const categoryMatch =
        filter.categories_id && filter.categories_id.length > 0
          ? filter.categories_id.some(id => item.categories_id.has(id))
          : true;

      const genreMatch =
        filter.genres_id && filter.genres_id.length > 0
          ? filter.genres_id.some(id => item.genres_id.has(id))
          : true;

      const castMemberMatch =
        filter.cast_members_id && filter.cast_members_id.length > 0
          ? filter.cast_members_id.some(id => item.cast_members_id.has(id))
          : true;

      return titleMatch && categoryMatch && genreMatch && castMemberMatch;
    });
  }

  async search(
    params: SearchParams<VideoFilter>,
  ): Promise<SearchResult<Video, VideoFilter>> {
    return super.search(params);
  }
}
