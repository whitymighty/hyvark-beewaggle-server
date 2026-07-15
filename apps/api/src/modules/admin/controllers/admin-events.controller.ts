import {
  Controller,
  Get,
  InternalServerErrorException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { DeliveriesService } from '../../deliveries/deliveries.service';
import { EventsService } from '../../events/events.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/events')
export class AdminEventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly deliveriesService: DeliveriesService,
  ) {}

  @Get()
  findAll(
    @Query('tenantId') tenantId: string,
    @Query('sourceId') sourceId?: string,
    @Query('eventType') eventType?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.eventsService.findAll({
      tenantId,
      sourceId,
      eventType,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Post(':id/evaluate')
  async evaluate(@Param('id') id: string) {
    try {
      return await this.deliveriesService.evaluateEvent(id);
    } catch (error) {
      throw new InternalServerErrorException({
        message: 'Event evaluation failed',
        detail: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  @Get(':id/evaluation-diagnostics')
  diagnostics(@Param('id') id: string) {
    return this.deliveriesService.diagnoseEventEvaluation(id);
  }
}
