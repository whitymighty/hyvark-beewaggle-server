import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { EventsService } from '../../events/events.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/events')
export class AdminEventsController {
  constructor(private readonly eventsService: EventsService) {}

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
}
