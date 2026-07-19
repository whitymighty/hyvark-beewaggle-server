import { IsOptional, IsString, MaxLength } from 'class-validator';

export class VerifyChannelConnectionDto {
  @IsOptional()
  @IsString()
  @MaxLength(40)
  to?: string;

  @IsOptional()
  @IsString()
  @MaxLength(480)
  text?: string;
}
