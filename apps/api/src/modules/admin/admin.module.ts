import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { AutomationsModule } from '../automations/automations.module';
import { ChannelsModule } from '../channels/channels.module';
import { ContactsModule } from '../contacts/contacts.module';
import { DeliveriesModule } from '../deliveries/deliveries.module';
import { DeviceTokensModule } from '../device-tokens/device-tokens.module';
import { EntitlementsModule } from '../entitlements/entitlements.module';
import { EventsModule } from '../events/events.module';
import { RulesModule } from '../rules/rules.module';
import { SourcesModule } from '../sources/sources.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { TemplatesModule } from '../templates/templates.module';
import { TenantsModule } from '../tenants/tenants.module';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { Source } from '../sources/entities/source.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { Tenant } from '../tenants/entities/tenant.entity';
import { AdminService } from './admin.service';
import { AdminChannelsController } from './controllers/admin-channels.controller';
import { AdminContactsController } from './controllers/admin-contacts.controller';
import { AdminDeliveriesController } from './controllers/admin-deliveries.controller';
import { AdminDeviceTokensController } from './controllers/admin-device-tokens.controller';
import { AdminEmailTasksController } from './controllers/admin-email-tasks.controller';
import { AdminEntitlementsController } from './controllers/admin-entitlements.controller';
import { AdminEventTypesController } from './controllers/admin-event-types.controller';
import { AdminEventsController } from './controllers/admin-events.controller';
import { AdminPushTasksController } from './controllers/admin-push-tasks.controller';
import { AdminRulesController } from './controllers/admin-rules.controller';
import { AdminSourcesController } from './controllers/admin-sources.controller';
import { AdminSubscriptionsController } from './controllers/admin-subscriptions.controller';
import { AdminTemplatesController } from './controllers/admin-templates.controller';
import { AdminTenantsController } from './controllers/admin-tenants.controller';
import { AdminSummaryController } from './controllers/admin-summary.controller';

@Module({
  imports: [
    AuthModule,
    AutomationsModule,
    ChannelsModule,
    ContactsModule,
    DeliveriesModule,
    DeviceTokensModule,
    EntitlementsModule,
    EventsModule,
    RulesModule,
    SourcesModule,
    SubscriptionsModule,
    TemplatesModule,
    TenantsModule,
    TypeOrmModule.forFeature([Tenant, Source, Delivery, Subscription]),
  ],
  controllers: [
    AdminChannelsController,
    AdminContactsController,
    AdminDeliveriesController,
    AdminDeviceTokensController,
    AdminEmailTasksController,
    AdminEntitlementsController,
    AdminEventTypesController,
    AdminEventsController,
    AdminPushTasksController,
    AdminRulesController,
    AdminSourcesController,
    AdminSubscriptionsController,
    AdminTemplatesController,
    AdminTenantsController,
    AdminSummaryController,
  ],
  providers: [AdminService],
})
export class AdminModule {}
