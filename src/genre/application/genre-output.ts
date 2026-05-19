import { Genre } from '../domain/genre.entity';

export type GenreOutput = {
  id: string;
  name: string;
  is_active: boolean;
  categories_id: string[];
  created_at: Date;
};

export class GenreOutputMapper {
  static toOutput(entity: Genre): GenreOutput {
    return {
      id: entity.id,
      name: entity.name,
      is_active: entity.is_active,
      categories_id: Array.from(entity.categories_id),
      created_at: entity.created_at,
    };
  }
}
