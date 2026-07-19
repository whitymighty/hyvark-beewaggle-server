import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EntitlementsModule } from '../entitlements/entitlements.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { Template } from './entities/template.entity';
import { PluginTemplatesController } from './plugin-templates.controller';
import { TemplatesController } from './templates.controller';
import { TemplatesService } from './templates.service';

@Module({
  imports: [
    EntitlementsModule,
    IntegrationsModule,
    TypeOrmModule.forFeature([Template]),
  ],
  controllers: [PluginTemplatesController, TemplatesController],
  providers: [TemplatesService],
  exports: [TypeOrmModule, TemplatesService],
})
export class TemplatesModule {}
