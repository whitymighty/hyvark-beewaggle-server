import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { IngestEventDto } from './dto/ingest-event.dto';
import { EventsService } from './events.service';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  ingest(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Body() dto: IngestEventDto,
  ) {
    return this.eventsService.ingest(sourceToken ?? authorization, dto);
  }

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
