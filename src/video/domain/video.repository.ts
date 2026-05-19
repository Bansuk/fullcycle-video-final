import { ISearchableRepository, SearchParams, SearchResult } from '../../shared/domain/repository/repository-interface';
import { Video } from './video.entity';

export type VideoFilter = {
  title?: string | null;
  categories_id?: string[] | null;
  genres_id?: string[] | null;
  cast_members_id?: string[] | null;
};

export type VideoSearchParams = SearchParams<VideoFilter>;
export type VideoSearchResult = SearchResult<Video, VideoFilter>;

export interface IVideoRepository
  extends ISearchableRepository<Video, VideoFilter, VideoSearchResult> {}
