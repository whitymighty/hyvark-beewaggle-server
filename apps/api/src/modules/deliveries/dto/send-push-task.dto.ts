import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsObject, IsOptional, IsString } from 'class-validator';

import { JsonObject } from '../../../common/types/json-object.type';

export class SendPushTaskDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(500)
  @IsString({ each: true })
  tokens: string[];

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}
