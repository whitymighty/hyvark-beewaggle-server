import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import { EventPurpose } from '../../../common/enums/event.enum';
import { JsonObject } from '../../../common/types/json-object.type';

export class CreateManualPushTaskDto {
  @IsUUID()
  channelConnectionId: string;

  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  body: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  imageUrl?: string;

  @IsOptional()
  @IsEnum(EventPurpose)
  purpose?: EventPurpose;

  @IsOptional()
  @IsObject()
  recipient?: JsonObject;

  @IsOptional()
  @IsObject()
  payload?: JsonObject;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
