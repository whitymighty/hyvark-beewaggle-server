import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';

export class IssueLicenseDto {
  @IsUUID()
  tenantId: string;

  @IsOptional()
  @IsUUID()
  subscriptionId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  activationLimit?: number;
}
