import { IsDateString, IsEnum, IsOptional, IsUUID } from 'class-validator';

import { SubscriptionStatus } from '../../../common/enums/subscription.enum';

export class UpdateSubscriptionDto {
  @IsOptional()
  @IsUUID()
  planId?: string;

  @IsOptional()
  @IsEnum(SubscriptionStatus)
  status?: SubscriptionStatus;

  @IsOptional()
  @IsDateString()
  expiresAt?: string | null;
}
