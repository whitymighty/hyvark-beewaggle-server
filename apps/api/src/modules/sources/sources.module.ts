import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EntitlementsModule } from '../entitlements/entitlements.module';
import { SourceToken } from '../integrations/entities/source-token.entity';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { DeviceToken } from '../device-tokens/entities/device-token.entity';
import { NormalizedEvent } from '../events/entities/normalized-event.entity';
import { Rule } from '../rules/entities/rule.entity';
import { Template } from '../templates/entities/template.entity';
import { Source } from './entities/source.entity';
import { SourcesController } from './sources.controller';
import { SourcesService } from './sources.service';

@Module({
  imports: [
    EntitlementsModule,
    TypeOrmModule.forFeature([
      Source,
      SourceToken,
      Rule,
      Template,
      ChannelConnection,
      Contact,
      DeviceToken,
      NormalizedEvent,
      Delivery,
    ]),
  ],
  controllers: [SourcesController],
  providers: [SourcesService],
  exports: [TypeOrmModule, SourcesService],
})
export class SourcesModule {}
