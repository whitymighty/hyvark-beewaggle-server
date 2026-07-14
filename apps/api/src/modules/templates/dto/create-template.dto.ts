import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import { ChannelType } from '../../../common/enums/channel.enum';
import { EventPurpose } from '../../../common/enums/event.enum';
import { JsonObject } from '../../../common/types/json-object.type';

export class CreateTemplateDto {
  @IsUUID()
  tenantId: string;

  @IsOptional()
  @IsUUID()
  ruleId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  key: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  name: string;

  @IsEnum(ChannelType)
  channelType: ChannelType;

  @IsEnum(EventPurpose)
  purpose: EventPurpose;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  locale?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  subject?: string;

  @IsOptional()
  @IsString()
  htmlBody?: string;

  @IsOptional()
  @IsString()
  textBody?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  body?: string;

  @IsOptional()
  @IsObject()
  payload?: JsonObject;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
