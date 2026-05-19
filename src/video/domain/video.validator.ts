import 'reflect-metadata';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ClassValidatorFields } from '../../shared/domain/validators/class-validator-fields';
import { Rating } from './rating.enum';
import { VideoProps } from './video.entity';

export class VideoRules {
  @MaxLength(255)
  @IsString()
  @IsNotEmpty()
  @Matches(/\S+/, { message: 'title should not be empty' })
  title!: string;

  @IsString()
  @IsOptional()
  description!: string | null;

  @Max(new Date().getFullYear() + 5)
  @Min(1888)
  @IsInt()
  @IsOptional()
  year_launched!: number | null;

  @Min(0)
  @IsInt()
  @IsOptional()
  duration!: number | null;

  @IsEnum(Rating)
  @IsOptional()
  rating!: Rating | null;

  @IsBoolean()
  @IsOptional()
  is_opened!: boolean;

  @IsBoolean()
  @IsOptional()
  is_published!: boolean;

  constructor({ title, description, year_launched, duration, rating, is_opened, is_published }: VideoProps) {
    Object.assign(this, { title, description, year_launched, duration, rating, is_opened, is_published });
  }
}

export class VideoValidator extends ClassValidatorFields<VideoRules> {
  validate(data: VideoProps): boolean {
    return super.validate(new VideoRules(data ?? {}));
  }
}

export class VideoValidatorFactory {
  static create(): VideoValidator {
    return new VideoValidator();
  }
}
