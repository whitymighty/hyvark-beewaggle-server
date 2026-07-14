import {
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class RegisterDeviceTokenDto {
  @IsString()
  @MaxLength(255)
  externalContactId: string;

  @IsString()
  token: string;

  @IsString()
  @MaxLength(40)
  platform: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  appIdentifier?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  locale?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  timezone?: string;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
