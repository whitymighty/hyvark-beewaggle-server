import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import {
  SourceProvider,
  SourceType,
} from '../../../common/enums/source.enum';
import { JsonObject } from '../../../common/types/json-object.type';

export class CreateSourceDto {
  @IsUUID()
  tenantId: string;

  @IsEnum(SourceType)
  type: SourceType;

  @IsEnum(SourceProvider)
  provider: SourceProvider;

  @IsString()
  @MaxLength(180)
  name: string;

  @IsString()
  @MaxLength(255)
  externalRef: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  domain?: string;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  defaultCurrency?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  timezone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  locale?: string;

  @IsOptional()
  @IsObject()
  capabilities?: JsonObject;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
