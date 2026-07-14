import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AnalyticsRollup } from './entities/analytics-rollup.entity';
import { UsageMeter } from './entities/usage-meter.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AnalyticsRollup, UsageMeter])],
  exports: [TypeOrmModule],
})
export class AnalyticsModule {}
