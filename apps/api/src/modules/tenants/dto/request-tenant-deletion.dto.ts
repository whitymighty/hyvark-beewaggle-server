import { IsOptional, IsString, MaxLength } from 'class-validator';

export class RequestTenantDeletionDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  reason?: string;
}
