import { Entity } from '../../shared/domain/entity';
import { EntityValidationError } from '../../shared/domain/errors/validation.error';
import { VideoValidatorFactory } from './video.validator';
import { Rating } from './rating.enum';
export { Rating } from './rating.enum';

export interface VideoProps {
  title: string;
  description?: string | null;
  year_launched?: number | null;
  duration?: number | null;
  rating?: Rating | null;
  is_opened?: boolean;
  is_published?: boolean;
  categories_id?: Set<string>;
  genres_id?: Set<string>;
  cast_members_id?: Set<string>;
  created_at?: Date;
}

export class Video extends Entity<VideoProps> {
  private constructor(props: VideoProps, id?: string) {
    super(
      {
        ...props,
        description: props.description ?? null,
        year_launched: props.year_launched ?? null,
        duration: props.duration ?? null,
        rating: props.rating ?? null,
        is_opened: props.is_opened ?? false,
        is_published: props.is_published ?? false,
        categories_id: props.categories_id ?? new Set(),
        genres_id: props.genres_id ?? new Set(),
        cast_members_id: props.cast_members_id ?? new Set(),
        created_at: props.created_at ?? new Date(),
      },
      id,
    );
  }

  static create(props: VideoProps, id?: string): Video {
    const video = new Video(props, id);
    Video.validate(video.props);
    return video;
  }

  private static validate(props: VideoProps): void {
    const validator = VideoValidatorFactory.create();
    const isValid = validator.validate(props);
    if (!isValid) {
      throw new EntityValidationError(validator.errors!);
    }
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string | null {
    return this.props.description ?? null;
  }

  get year_launched(): number | null {
    return this.props.year_launched ?? null;
  }

  get duration(): number | null {
    return this.props.duration ?? null;
  }

  get rating(): Rating | null {
    return this.props.rating ?? null;
  }

  get is_opened(): boolean {
    return this.props.is_opened!;
  }

  get is_published(): boolean {
    return this.props.is_published!;
  }

  get categories_id(): Set<string> {
    return this.props.categories_id!;
  }

  get genres_id(): Set<string> {
    return this.props.genres_id!;
  }

  get cast_members_id(): Set<string> {
    return this.props.cast_members_id!;
  }

  get created_at(): Date {
    return this.props.created_at!;
  }

  changeTitle(title: string): void {
    Video.validate({ ...this.props, title });
    (this.props as VideoProps).title = title;
  }

  changeDescription(description: string | null): void {
    (this.props as VideoProps).description = description;
  }

  changeYearLaunched(year_launched: number | null): void {
    (this.props as VideoProps).year_launched = year_launched;
  }

  changeDuration(duration: number | null): void {
    (this.props as VideoProps).duration = duration;
  }

  changeRating(rating: Rating | null): void {
    (this.props as VideoProps).rating = rating;
  }

  markAsOpened(): void {
    (this.props as VideoProps).is_opened = true;
  }

  markAsClosed(): void {
    (this.props as VideoProps).is_opened = false;
  }

  publish(): void {
    (this.props as VideoProps).is_published = true;
  }

  unpublish(): void {
    (this.props as VideoProps).is_published = false;
  }

  syncCategoriesId(categoriesId: string[]): void {
    (this.props as VideoProps).categories_id = new Set(categoriesId);
  }

  syncGenresId(genresId: string[]): void {
    (this.props as VideoProps).genres_id = new Set(genresId);
  }

  syncCastMembersId(castMembersId: string[]): void {
    (this.props as VideoProps).cast_members_id = new Set(castMembersId);
  }
}
