import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IntegrationsModule } from '../integrations/integrations.module';
import { DeviceTokensController } from './device-tokens.controller';
import { DeviceTokensService } from './device-tokens.service';
import { DeviceToken } from './entities/device-token.entity';

@Module({
  imports: [IntegrationsModule, TypeOrmModule.forFeature([DeviceToken])],
  controllers: [DeviceTokensController],
  providers: [DeviceTokensService],
  exports: [TypeOrmModule, DeviceTokensService],
})
export class DeviceTokensModule {}
