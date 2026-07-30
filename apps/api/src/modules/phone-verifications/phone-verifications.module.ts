import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CommonModule } from '../../common/common.module';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { OoredooRestSmsService } from '../deliveries/ooredoo-rest-sms.service';
import { EntitlementsModule } from '../entitlements/entitlements.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { PhoneVerification } from './entities/phone-verification.entity';
import { PhoneVerificationsController } from './phone-verifications.controller';
import { PhoneVerificationsService } from './phone-verifications.service';

@Module({
  imports: [
    CommonModule,
    EntitlementsModule,
    IntegrationsModule,
    TypeOrmModule.forFeature([ChannelConnection, PhoneVerification]),
  ],
  controllers: [PhoneVerificationsController],
  providers: [OoredooRestSmsService, PhoneVerificationsService],
})
export class PhoneVerificationsModule {}
