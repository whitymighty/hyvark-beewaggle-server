import { IsString, IsUUID, Matches } from 'class-validator';

export class ConfirmPhoneVerificationDto {
  @IsUUID()
  verificationId: string;

  @IsString()
  @Matches(/^[0-9]{4,8}$/)
  code: string;
}
