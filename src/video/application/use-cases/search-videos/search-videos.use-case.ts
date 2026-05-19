import { IVideoRepository, VideoFilter } from '../../../domain/video.repository';
import { SearchParams, SortDirection } from '../../../../shared/domain/repository/repository-interface';
import { VideoOutput, VideoOutputMapper } from '../../video-output';

export type SearchVideosInput = {
  page?: number;
  per_page?: number;
  sort?: string | null;
  sort_dir?: SortDirection | null;
  filter?: VideoFilter | null;
};

export type SearchVideosOutput = {
  items: VideoOutput[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
  sort: string | null;
  sort_dir: SortDirection | null;
  filter: VideoFilter | null;
};

export class SearchVideosUseCase {
  constructor(private readonly videoRepo: IVideoRepository) {}

  async execute(input: SearchVideosInput): Promise<SearchVideosOutput> {
    const params = new SearchParams<VideoFilter>(input);
    const result = await this.videoRepo.search(params);

    return {
      items: result.items.map(VideoOutputMapper.toOutput),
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
