import { Entity } from '../../shared/domain/entity';
import { EntityValidationError } from '../../shared/domain/errors/validation.error';
import { GenreValidatorFactory } from './genre.validator';

export interface GenreProps {
  name: string;
  is_active?: boolean;
  categories_id?: Set<string>;
  created_at?: Date;
}

export class Genre extends Entity<GenreProps> {
  private constructor(props: GenreProps, id?: string) {
    super(
      {
        ...props,
        is_active: props.is_active ?? true,
        categories_id: props.categories_id ?? new Set(),
        created_at: props.created_at ?? new Date(),
      },
      id,
    );
  }

  static create(props: GenreProps, id?: string): Genre {
    const genre = new Genre(props, id);
    Genre.validate(genre.props);
    return genre;
  }

  private static validate(props: GenreProps): void {
    const validator = GenreValidatorFactory.create();
    const isValid = validator.validate(props);
    if (!isValid) {
      throw new EntityValidationError(validator.errors!);
    }
  }

  get name(): string {
    return this.props.name;
  }

  get is_active(): boolean {
    return this.props.is_active!;
  }

  get categories_id(): Set<string> {
    return this.props.categories_id!;
  }

  get created_at(): Date {
    return this.props.created_at!;
  }

  changeName(name: string): void {
    Genre.validate({ ...this.props, name });
    (this.props as GenreProps).name = name;
  }

  activate(): void {
    (this.props as GenreProps).is_active = true;
  }

  deactivate(): void {
    (this.props as GenreProps).is_active = false;
  }

  addCategoryId(categoryId: string): void {
    this.props.categories_id!.add(categoryId);
  }

  removeCategoryId(categoryId: string): void {
    this.props.categories_id!.delete(categoryId);
  }

  syncCategoriesId(categoriesId: string[]): void {
    (this.props as GenreProps).categories_id = new Set(categoriesId);
  }
}
