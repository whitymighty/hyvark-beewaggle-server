import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { SetEntitlementDto } from '../../entitlements/dto/set-entitlement.dto';
import { EntitlementsService } from '../../entitlements/entitlements.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/entitlements')
export class AdminEntitlementsController {
  constructor(private readonly entitlementsService: EntitlementsService) {}

  @Get('status')
  status(@Query('tenantId') tenantId: string) {
    return this.entitlementsService.getAccess(tenantId);
  }

  @Get()
  listOverrides(@Query('tenantId') tenantId: string) {
    return this.entitlementsService.listOverrides(tenantId);
  }

  @Put(':key')
  setOverride(
    @Query('tenantId') tenantId: string,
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

  @Delete(':key')
  removeOverride(@Query('tenantId') tenantId: string, @Param('key') key: string) {
    return this.entitlementsService.removeOverride(tenantId, key);
  }
}
