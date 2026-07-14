import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { SourceStatus } from '../../../common/enums/source.enum';
import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { CreateSourceDto } from '../../sources/dto/create-source.dto';
import { UpdateSourceDto } from '../../sources/dto/update-source.dto';
import { SourcesService } from '../../sources/sources.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/sources')
export class AdminSourcesController {
  constructor(private readonly sourcesService: SourcesService) {}

  @Post()
  create(@Body() dto: CreateSourceDto) {
    return this.sourcesService.create(dto);
  }

  @Get()
  findAll(
    @Query('tenantId') tenantId: string,
    @Query('provider') provider?: string,
    @Query('status') status?: SourceStatus,
  ) {
    return this.sourcesService.findAll(tenantId, provider, status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sourcesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSourceDto) {
    return this.sourcesService.update(id, dto);
  }

  @Post(':id/disconnect')
  disconnect(@Param('id') id: string) {
    return this.sourcesService.disconnect(id);
  }

  @Post(':id/tokens/rotate')
  rotateToken(@Param('id') id: string) {
    return this.sourcesService.rotateToken(id);
  }

  @Get(':id/rules')
  findRules(@Param('id') id: string) {
    return this.sourcesService.findRules(id);
  }

  @Get(':id/templates')
  findTemplates(@Param('id') id: string) {
    return this.sourcesService.findTemplates(id);
  }

  @Get(':id/channel-connections')
  findChannelConnections(@Param('id') id: string) {
    return this.sourcesService.findChannelConnections(id);
  }

  @Get(':id/contacts')
  findContacts(@Param('id') id: string) {
    return this.sourcesService.findContacts(id);
  }

  @Get(':id/device-tokens')
  findDeviceTokens(@Param('id') id: string) {
    return this.sourcesService.findDeviceTokens(id);
  }

  @Get(':id/events')
  findEvents(@Param('id') id: string, @Query('limit') limit?: string) {
    return this.sourcesService.findEvents(id, limit ? Number(limit) : undefined);
  }

  @Get(':id/deliveries')
  findDeliveries(@Param('id') id: string, @Query('limit') limit?: string) {
    return this.sourcesService.findDeliveries(
      id,
      limit ? Number(limit) : undefined,
    );
  }
}
