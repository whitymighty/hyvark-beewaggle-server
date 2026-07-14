import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';

import { ActivateLicenseDto } from './dto/activate-license.dto';
import { IssueLicenseDto } from './dto/issue-license.dto';
import { ManualSubscriptionDto } from './dto/manual-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { SubscriptionsService } from './subscriptions.service';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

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

  @Get(':id')
  findSubscription(@Param('id') id: string) {
    return this.subscriptionsService.findSubscription(id);
  }

  @Patch(':id')
  updateSubscription(
    @Param('id') id: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.updateSubscription(id, dto);
  }

  @Post('manual')
  createManualSubscription(@Body() dto: ManualSubscriptionDto) {
    return this.subscriptionsService.createManualSubscription(dto);
  }

}
