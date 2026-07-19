import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { ChannelsService } from '../../channels/channels.service';
import { CreateChannelConnectionDto } from '../../channels/dto/create-channel-connection.dto';
import { UpdateChannelConnectionDto } from '../../channels/dto/update-channel-connection.dto';
import { VerifyChannelConnectionDto } from '../../channels/dto/verify-channel-connection.dto';

@UseGuards(AdminTokenGuard)
@Controller('admin/channel-connections')
export class AdminChannelsController {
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

  @Post(':id/verify')
  verify(@Param('id') id: string, @Body() dto: VerifyChannelConnectionDto) {
    return this.channelsService.verify(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.channelsService.remove(id);
  }
}
