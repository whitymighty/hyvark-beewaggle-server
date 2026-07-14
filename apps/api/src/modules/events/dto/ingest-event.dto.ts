import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class IngestEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  schemaVersion: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  idempotencyKey: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  eventType: string;

  @IsDateString()
  occurredAt: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  subjectType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  subjectExternalId?: string;

  @IsObject()
  recipient: JsonObject;

  @IsOptional()
  @IsArray()
  eligibility?: JsonObject[];

  @IsObject()
  data: JsonObject;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
