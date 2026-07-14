import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EntitlementsModule } from '../entitlements/entitlements.module';
import { LicenseActivation } from './entities/license-activation.entity';
import { Feature } from './entities/feature.entity';
import { License } from './entities/license.entity';
import { Plan } from './entities/plan.entity';
import { Subscription } from './entities/subscription.entity';
import { FeaturesController } from './features.controller';
import { PlansController } from './plans.controller';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';

@Module({
  imports: [
    EntitlementsModule,
    TypeOrmModule.forFeature([
      Plan,
      Feature,
      Subscription,
      License,
      LicenseActivation,
    ]),
  ],
  controllers: [SubscriptionsController, PlansController, FeaturesController],
  providers: [SubscriptionsService],
  exports: [TypeOrmModule, SubscriptionsService],
})
export class SubscriptionsModule {}
