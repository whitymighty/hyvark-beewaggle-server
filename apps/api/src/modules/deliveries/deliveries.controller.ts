import { Controller, Get, Param, Post, Query } from '@nestjs/common';

import { ChannelType } from '../../common/enums/channel.enum';
import { DeliveryStatus } from '../../common/enums/delivery.enum';
import { DeliveriesService } from './deliveries.service';

@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Get()
  findAll(
    @Query('tenantId') tenantId: string,
    @Query('sourceId') sourceId?: string,
    @Query('channelType') channelType?: ChannelType,
    @Query('status') status?: DeliveryStatus,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.deliveriesService.findAll({
      tenantId,
      sourceId,
      channelType,
      status,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.deliveriesService.findOne(id);
  }

  @Post(':id/retry')
  retry(@Param('id') id: string) {
    return this.deliveriesService.retry(id);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.deliveriesService.cancel(id);
  }

  @Post(':id/status-refresh')
  refreshStatus(@Param('id') id: string, @Query('detailed') detailed?: string) {
    return this.deliveriesService.refreshSmsStatus(id, detailed === 'true');
  }
}
