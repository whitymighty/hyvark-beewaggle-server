import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { EventsService } from '../../events/events.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/event-types')
export class AdminEventTypesController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('active') active?: string,
    @Query('search') search?: string,
  ) {
    return this.eventsService.findEventTypes({
      category,
      active: active === undefined ? undefined : active === 'true',
      search,
    });
  }
}
