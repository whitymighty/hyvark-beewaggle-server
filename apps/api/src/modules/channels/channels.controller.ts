import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { ChannelsService } from './channels.service';
import { CreateChannelConnectionDto } from './dto/create-channel-connection.dto';
import { UpdateChannelConnectionDto } from './dto/update-channel-connection.dto';

@Controller('channel-connections')
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  @Post()
  create(@Body() dto: CreateChannelConnectionDto) {
    return this.channelsService.create(dto);
  }

  @Get()
  findAll(
    @Query('tenantId') tenantId: string,
    @Query('sourceId') sourceId?: string,
  ) {
    return this.channelsService.findAll(tenantId, sourceId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.channelsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateChannelConnectionDto) {
    return this.channelsService.update(id, dto);
  }

  @Post(':id/enable')
  enable(@Param('id') id: string) {
    return this.channelsService.enable(id);
  }

  @Post(':id/disable')
  disable(@Param('id') id: string) {
    return this.channelsService.disable(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.channelsService.remove(id);
  }
}
