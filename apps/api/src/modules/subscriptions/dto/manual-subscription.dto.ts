import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

import { SubscriptionStatus } from '../../../common/enums/subscription.enum';

export class ManualSubscriptionDto {
  @IsUUID()
  tenantId: string;

  @IsString()
  planKey: string;

  @IsOptional()
  @IsEnum(SubscriptionStatus)
  status?: SubscriptionStatus;

  @IsOptional()
  @IsDateString()
  expiresAt?: string | null;
}
