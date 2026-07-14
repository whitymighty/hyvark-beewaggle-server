import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CommonModule } from '../../common/common.module';
import { EntitlementsModule } from '../entitlements/entitlements.module';
import { ChannelsController } from './channels.controller';
import { ChannelsService } from './channels.service';
import { ChannelConnection } from './entities/channel-connection.entity';

@Module({
  imports: [
    CommonModule,
    EntitlementsModule,
    TypeOrmModule.forFeature([ChannelConnection]),
  ],
  controllers: [ChannelsController],
  providers: [ChannelsService],
  exports: [TypeOrmModule, ChannelsService],
})
export class ChannelsModule {}
