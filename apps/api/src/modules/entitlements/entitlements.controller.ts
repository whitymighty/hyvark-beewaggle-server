import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  Query,
} from '@nestjs/common';

import { SetEntitlementDto } from './dto/set-entitlement.dto';
import { EntitlementsService } from './entitlements.service';

@Controller('subscriptions')
export class EntitlementsController {
  constructor(private readonly entitlementsService: EntitlementsService) {}

  @Get('status')
  status(@Query('tenantId', ParseUUIDPipe) tenantId: string) {
    return this.entitlementsService.getAccess(tenantId);
  }

  @Get('entitlements')
  listOverrides(@Query('tenantId', ParseUUIDPipe) tenantId: string) {
    return this.entitlementsService.listOverrides(tenantId);
  }

  @Put('entitlements/:key')
  setOverride(
    @Query('tenantId', ParseUUIDPipe) tenantId: string,
    @Param('key') key: string,
    @Body() dto: SetEntitlementDto,
  ) {
    return this.entitlementsService.setOverride(
      tenantId,
      key,
      dto.value,
      dto.expiresAt,
    );
  }

  @Delete('entitlements/:key')
  removeOverride(
    @Query('tenantId', ParseUUIDPipe) tenantId: string,
    @Param('key') key: string,
  ) {
    return this.entitlementsService.removeOverride(tenantId, key);
  }
}
