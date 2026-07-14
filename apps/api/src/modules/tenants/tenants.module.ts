import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsageMeter } from '../analytics/entities/usage-meter.entity';
import { AuditLog } from '../audit/entities/audit-log.entity';
import { BillingEvent } from '../billing/entities/billing-event.entity';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { DeviceToken } from '../device-tokens/entities/device-token.entity';
import { Entitlement } from '../entitlements/entities/entitlement.entity';
import { NormalizedEvent } from '../events/entities/normalized-event.entity';
import { Rule } from '../rules/entities/rule.entity';
import { Source } from '../sources/entities/source.entity';
import { License } from '../subscriptions/entities/license.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { Template } from '../templates/entities/template.entity';
import { Tenant } from './entities/tenant.entity';
import { TenantsController } from './tenants.controller';
import { TenantsService } from './tenants.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Tenant,
      Source,
      Subscription,
      License,
      Entitlement,
      Rule,
      Template,
      ChannelConnection,
      Contact,
      DeviceToken,
      NormalizedEvent,
      Delivery,
      UsageMeter,
      AuditLog,
      BillingEvent,
    ]),
  ],
  controllers: [TenantsController],
  providers: [TenantsService],
  exports: [TypeOrmModule, TenantsService],
})
export class TenantsModule {}
