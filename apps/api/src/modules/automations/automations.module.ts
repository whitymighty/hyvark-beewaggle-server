import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { EntitlementsModule } from '../entitlements/entitlements.module';
import { Rule } from '../rules/entities/rule.entity';
import { Template } from '../templates/entities/template.entity';
import { Tenant } from '../tenants/entities/tenant.entity';
import { AutomationCatalogService } from './automation-catalog.service';
import { AutomationSyncService } from './automation-sync.service';

@Module({
  imports: [
    EntitlementsModule,
    TypeOrmModule.forFeature([ChannelConnection, Rule, Template, Tenant]),
  ],
  providers: [AutomationCatalogService, AutomationSyncService],
  exports: [AutomationSyncService],
})
export class AutomationsModule {}
