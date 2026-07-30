import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
} from '@nestjs/common';

import { SourceAuthService } from '../integrations/source-auth.service';
import { ConfirmPhoneVerificationDto } from './dto/confirm-phone-verification.dto';
import { StartPhoneVerificationDto } from './dto/start-phone-verification.dto';
import { PhoneVerificationsService } from './phone-verifications.service';

@Controller('phone-verifications')
export class PhoneVerificationsController {
  constructor(
    private readonly sourceAuth: SourceAuthService,
    private readonly phoneVerifications: PhoneVerificationsService,
  ) {}

  @Post('start')
  async start(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Body() dto: StartPhoneVerificationDto,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    return this.phoneVerifications.start(auth, dto);
  }

  @Post('confirm')
  async confirm(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Body() dto: ConfirmPhoneVerificationDto,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    return this.phoneVerifications.confirm(auth, dto);
  }

  @Get(':id')
  async status(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Param('id') id: string,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    return this.phoneVerifications.status(auth, id);
  }
}
