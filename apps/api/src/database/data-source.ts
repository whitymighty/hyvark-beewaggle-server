import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { AnalyticsRollup } from '../modules/analytics/entities/analytics-rollup.entity';
import { UsageMeter } from '../modules/analytics/entities/usage-meter.entity';
import { AuditLog } from '../modules/audit/entities/audit-log.entity';
import { BillingEvent } from '../modules/billing/entities/billing-event.entity';
import { ChannelConnection } from '../modules/channels/entities/channel-connection.entity';
import { Contact } from '../modules/contacts/entities/contact.entity';
import { DeliveryAttempt } from '../modules/deliveries/entities/delivery-attempt.entity';
import { Delivery } from '../modules/deliveries/entities/delivery.entity';
import { DeviceToken } from '../modules/device-tokens/entities/device-token.entity';
import { Entitlement } from '../modules/entitlements/entities/entitlement.entity';
import { EventType } from '../modules/events/entities/event-type.entity';
import { NormalizedEvent } from '../modules/events/entities/normalized-event.entity';
import { SourceToken } from '../modules/integrations/entities/source-token.entity';
import { PhoneVerification } from '../modules/phone-verifications/entities/phone-verification.entity';
import { Rule } from '../modules/rules/entities/rule.entity';
import { Source } from '../modules/sources/entities/source.entity';
import { LicenseActivation } from '../modules/subscriptions/entities/license-activation.entity';
import { Feature } from '../modules/subscriptions/entities/feature.entity';
import { License } from '../modules/subscriptions/entities/license.entity';
import { Plan } from '../modules/subscriptions/entities/plan.entity';
import { Subscription } from '../modules/subscriptions/entities/subscription.entity';
import { Template } from '../modules/templates/entities/template.entity';
import { Tenant } from '../modules/tenants/entities/tenant.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 5432),
  username: process.env.DATABASE_USER ?? 'beewaggle',
  password: process.env.DATABASE_PASSWORD ?? 'beewaggle',
  database: process.env.DATABASE_NAME ?? 'beewaggle',
  ssl:
    process.env.DATABASE_SSL === 'true'
      ? { rejectUnauthorized: false }
      : false,
  synchronize: false,
  entities: [
    AnalyticsRollup,
    UsageMeter,
    AuditLog,
    BillingEvent,
    ChannelConnection,
    Contact,
    Delivery,
    DeliveryAttempt,
    DeviceToken,
    Entitlement,
    EventType,
    NormalizedEvent,
    SourceToken,
    PhoneVerification,
    Rule,
    Source,
    LicenseActivation,
    Feature,
    License,
    Plan,
    Subscription,
    Template,
    Tenant,
  ],
  migrations: ['apps/api/src/database/migrations/*.ts'],
});
