import { IsObject, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class CreateContactDto {
  @IsUUID()
  tenantId: string;

  @IsUUID()
  sourceId: string;

  @IsString()
  @MaxLength(255)
  externalId: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  phone?: string;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
