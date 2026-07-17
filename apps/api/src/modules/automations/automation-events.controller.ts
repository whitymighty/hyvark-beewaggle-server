import { Controller, Get } from '@nestjs/common';

import { AutomationCatalogService } from './automation-catalog.service';

@Controller('automation-events')
export class AutomationEventsController {
  constructor(private readonly catalog: AutomationCatalogService) {}

  @Get()
  findAll() {
    return {
      catalog: this.catalog.getCatalogName(),
      events: this.catalog.listEventDefinitions(),
    };
  }
}
