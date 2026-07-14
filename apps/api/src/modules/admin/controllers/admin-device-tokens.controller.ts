import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { DeviceTokensService } from '../../device-tokens/device-tokens.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/device-tokens')
export class AdminDeviceTokensController {
  constructor(private readonly deviceTokensService: DeviceTokensService) {}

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
