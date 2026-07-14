import {
  IsArray,
  IsBoolean,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class CreatePlanDto {
  @IsString()
  @MaxLength(80)
  key: string;

  @IsString()
  @MaxLength(140)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  featureKeys?: string[];

  @IsOptional()
  @IsObject()
  limits?: JsonObject;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  billingInterval?: string;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
