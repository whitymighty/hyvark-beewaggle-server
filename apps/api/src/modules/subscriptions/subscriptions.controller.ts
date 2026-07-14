import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { SetEntitlementDto } from '../entitlements/dto/set-entitlement.dto';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { IssueLicenseDto } from './dto/issue-license.dto';
import { ManualSubscriptionDto } from './dto/manual-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { SubscriptionsService } from './subscriptions.service';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly entitlementsService: EntitlementsService,
  ) {}

  @Post('licenses/activate')
  activateLicense(@Body() dto: ActivateLicenseDto) {
    return this.subscriptionsService.activateLicense(dto);
  }

  @Post('licenses')
  issueLicense(@Body() dto: IssueLicenseDto) {
    return this.subscriptionsService.issueLicense(dto);
  }

  @Get('licenses')
  findLicenses(@Query('tenantId') tenantId: string) {
    return this.subscriptionsService.findLicenses(tenantId);
  }

  @Post('licenses/:id/revoke')
  revokeLicense(@Param('id') id: string) {
    return this.subscriptionsService.revokeLicense(id);
  }

  @Get()
  findSubscriptions(@Query('tenantId') tenantId?: string) {
    return this.subscriptionsService.findSubscriptions(tenantId);
  }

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

  @Get(':id')
  findSubscription(@Param('id', ParseUUIDPipe) id: string) {
    return this.subscriptionsService.findSubscription(id);
  }

  @Patch(':id')
  updateSubscription(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.updateSubscription(id, dto);
  }

  @Post('manual')
  createManualSubscription(@Body() dto: ManualSubscriptionDto) {
    return this.subscriptionsService.createManualSubscription(dto);
  }

}
