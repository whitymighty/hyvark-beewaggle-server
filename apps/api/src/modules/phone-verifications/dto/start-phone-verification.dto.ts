import {
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';
import { PhoneVerificationPurpose } from '../entities/phone-verification.entity';

export class StartPhoneVerificationDto {
  @IsString()
  @Matches(/^\+?[0-9]{8,20}$/)
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  externalContactId?: string;

  @IsOptional()
  @IsString()
  @Matches(/^(phone_verification|login_2fa)$/)
  purpose?: PhoneVerificationPurpose;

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
