import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DeliveriesModule } from '../deliveries/deliveries.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { EventType } from './entities/event-type.entity';
import { NormalizedEvent } from './entities/normalized-event.entity';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

@Module({
  imports: [
    DeliveriesModule,
    IntegrationsModule,
    TypeOrmModule.forFeature([EventType, NormalizedEvent]),
  ],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [TypeOrmModule, EventsService],
})
export class EventsModule {}
