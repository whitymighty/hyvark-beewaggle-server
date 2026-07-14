import { IsEmail, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class CreateTenantDto {
  @IsString()
  @MaxLength(160)
  name: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(160)
  primaryEmail?: string;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
