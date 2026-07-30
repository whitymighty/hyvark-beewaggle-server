import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import redisConfig from './config/redis.config';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuditModule } from './modules/audit/audit.module';
import { AutomationsModule } from './modules/automations/automations.module';
import { BillingModule } from './modules/billing/billing.module';
import { ChannelsModule } from './modules/channels/channels.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { DeliveriesModule } from './modules/deliveries/deliveries.module';
import { DeviceTokensModule } from './modules/device-tokens/device-tokens.module';
import { EntitlementsModule } from './modules/entitlements/entitlements.module';
import { EventsModule } from './modules/events/events.module';
import { HealthController } from './modules/health.controller';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { PhoneVerificationsModule } from './modules/phone-verifications/phone-verifications.module';
import { RulesModule } from './modules/rules/rules.module';
import { SourcesModule } from './modules/sources/sources.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { TenantsModule } from './modules/tenants/tenants.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, redisConfig],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('database.host'),
        port: config.get<number>('database.port'),
        username: config.get<string>('database.user'),
        password: config.get<string>('database.password'),
        database: config.get<string>('database.name'),
        ssl: config.get<boolean>('database.ssl')
          ? { rejectUnauthorized: false }
          : false,
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('redis.host'),
          port: config.get<number>('redis.port'),
          password: config.get<string>('redis.password') || undefined,
        },
      }),
    }),
    TenantsModule,
    SubscriptionsModule,
    EntitlementsModule,
    SourcesModule,
    EventsModule,
    RulesModule,
    TemplatesModule,
    ChannelsModule,
    DeliveriesModule,
    ContactsModule,
    DeviceTokensModule,
    IntegrationsModule,
    PhoneVerificationsModule,
    AutomationsModule,
    AnalyticsModule,
    BillingModule,
    AuditModule,
    AdminModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
