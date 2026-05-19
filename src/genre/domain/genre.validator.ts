import 'reflect-metadata';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ClassValidatorFields } from '../../shared/domain/validators/class-validator-fields';
import { GenreProps } from './genre.entity';

export class GenreRules {
  @MaxLength(255)
  @IsString()
  @IsNotEmpty()
  @Matches(/\S+/, { message: 'name should not be empty' })
  name!: string;

  @IsBoolean()
  @IsOptional()
  is_active!: boolean;

  constructor({ name, is_active }: GenreProps) {
    Object.assign(this, { name, is_active });
  }
}

export class GenreValidator extends ClassValidatorFields<GenreRules> {
  validate(data: GenreProps): boolean {
    return super.validate(new GenreRules(data ?? {}));
  }
}

export class GenreValidatorFactory {
  static create(): GenreValidator {
    return new GenreValidator();
  }
}
