import {
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import {
  ChannelProvider,
  ChannelType,
} from '../../../common/enums/channel.enum';
import { JsonObject } from '../../../common/types/json-object.type';

export class CreateChannelConnectionDto {
  @IsUUID()
  tenantId: string;

  @IsOptional()
  @IsUUID()
  sourceId?: string;

  @IsEnum(ChannelType)
  type: ChannelType;

  @IsEnum(ChannelProvider)
  provider: ChannelProvider;

  @IsString()
  @MaxLength(160)
  name: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsObject()
  credentials?: JsonObject;

  @IsOptional()
  @IsObject()
  settings?: JsonObject;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
