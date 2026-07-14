import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';
import { DeviceTokensService } from './device-tokens.service';

@Controller('device-tokens')
export class DeviceTokensController {
  constructor(private readonly deviceTokensService: DeviceTokensService) {}

  @Post()
  register(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Body() dto: RegisterDeviceTokenDto,
  ) {
    return this.deviceTokensService.register(sourceToken ?? authorization, dto);
  }

  @Get()
  findAll(
    @Query('tenantId') tenantId: string,
    @Query('sourceId') sourceId?: string,
    @Query('externalContactId') externalContactId?: string,
    @Query('enabled') enabled?: string,
    @Query('platform') platform?: string,
  ) {
    return this.deviceTokensService.findAll({
      tenantId,
      sourceId,
      externalContactId,
      enabled: enabled === undefined ? undefined : enabled === 'true',
      platform,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.deviceTokensService.findOne(id);
  }

  @Post(':id/revoke')
  revoke(@Param('id') id: string) {
    return this.deviceTokensService.revoke(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deviceTokensService.remove(id);
  }
}
