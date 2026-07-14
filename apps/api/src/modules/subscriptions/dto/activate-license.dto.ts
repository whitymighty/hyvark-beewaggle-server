import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class ActivateLicenseDto {
  @IsString()
  licenseKey: string;

  @IsUUID()
  tenantId: string;

  @IsOptional()
  @IsUUID()
  sourceId?: string;

  @IsString()
  @MaxLength(255)
  siteUrl: string;
}
