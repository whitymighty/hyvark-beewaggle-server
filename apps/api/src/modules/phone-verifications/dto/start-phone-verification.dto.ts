import {
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class StartPhoneVerificationDto {
  @IsString()
  @Matches(/^\+?[0-9]{8,20}$/)
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  externalContactId?: string;

  @IsOptional()
  @IsUUID()
  channelConnectionId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  messageTemplate?: string;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
