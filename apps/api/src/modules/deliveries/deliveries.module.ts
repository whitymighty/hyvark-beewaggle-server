import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { NormalizedEvent } from '../events/entities/normalized-event.entity';
import { IntegrationsModule } from '../integrations/integrations.module';
import { Rule } from '../rules/entities/rule.entity';
import { Template } from '../templates/entities/template.entity';
import { DeliveriesService } from './deliveries.service';
import { DeliveriesController } from './deliveries.controller';
import { EmailTasksController } from './email-tasks.controller';
import { DeliveryAttempt } from './entities/delivery-attempt.entity';
import { Delivery } from './entities/delivery.entity';
import { FirebaseFcmService } from './firebase-fcm.service';
import { OoredooRestSmsService } from './ooredoo-rest-sms.service';
import { EventEvaluationProcessor } from './processors/event-evaluation.processor';
import { SmsDeliveryProcessor } from './processors/sms-delivery.processor';
import { WebhookDeliveryProcessor } from './processors/webhook-delivery.processor';
import { CommonModule } from '../../common/common.module';
import { EntitlementsModule } from '../entitlements/entitlements.module';
import { PushTasksController } from './push-tasks.controller';

@Module({
  imports: [
    CommonModule,
    EntitlementsModule,
    IntegrationsModule,
    BullModule.registerQueue(
      { name: 'events' },
      { name: 'deliveries' },
      { name: 'webhooks' },
      { name: 'sms' },
      { name: 'email-tasks' },
      { name: 'billing-webhooks' },
      { name: 'cleanup' },
      { name: 'analytics' },
    ),
    TypeOrmModule.forFeature([
      Delivery,
      DeliveryAttempt,
      NormalizedEvent,
      Rule,
      Template,
      ChannelConnection,
    ]),
  ],
  controllers: [EmailTasksController, PushTasksController, DeliveriesController],
  providers: [
    DeliveriesService,
    FirebaseFcmService,
    OoredooRestSmsService,
    EventEvaluationProcessor,
    SmsDeliveryProcessor,
    WebhookDeliveryProcessor,
  ],
  exports: [TypeOrmModule, BullModule, DeliveriesService],
})
export class DeliveriesModule {}
