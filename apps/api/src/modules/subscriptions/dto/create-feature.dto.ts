import {
  IsBoolean,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class CreateFeatureDto {
  @IsString()
  @MaxLength(120)
  key: string;

  @IsString()
  @MaxLength(160)
  name: string;

  @IsString()
  @MaxLength(80)
  category: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
