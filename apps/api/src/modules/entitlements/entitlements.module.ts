import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsageMeter } from '../analytics/entities/usage-meter.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { EntitlementsController } from './entitlements.controller';
import { EntitlementsService } from './entitlements.service';
import { Entitlement } from './entities/entitlement.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Entitlement, Subscription, UsageMeter]),
  ],
  controllers: [EntitlementsController],
  providers: [EntitlementsService],
  exports: [TypeOrmModule, EntitlementsService],
})
export class EntitlementsModule {}
