import { IsDateString, IsOptional } from 'class-validator';

import { JsonValue } from '../../../common/types/json-object.type';

export class SetEntitlementDto {
  value: JsonValue;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
