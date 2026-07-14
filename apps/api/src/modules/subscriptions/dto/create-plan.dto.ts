import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { BillingInterval } from '../../../common/enums/billing-interval.enum';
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
  @IsEnum(BillingInterval)
  billingInterval?: BillingInterval;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
