import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

import { EventPurpose } from '../../../common/enums/event.enum';
import { RuleStatus } from '../../../common/enums/rule.enum';
import { JsonObject } from '../../../common/types/json-object.type';

export class CreateRuleDto {
  @IsUUID()
  tenantId: string;

  @IsOptional()
  @IsUUID()
  sourceId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  eventType: string;

  @IsEnum(EventPurpose)
  purpose: EventPurpose;

  @IsOptional()
  @IsEnum(RuleStatus)
  status?: RuleStatus;

  @IsOptional()
  @IsArray()
  conditions?: JsonObject[];

  @IsArray()
  actions: JsonObject[];

  @IsOptional()
  @IsInt()
  @Min(0)
  delaySeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  priority?: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  presetKey?: string;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
