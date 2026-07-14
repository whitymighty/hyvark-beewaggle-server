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
import { ActivateLicenseDto } from '../../subscriptions/dto/activate-license.dto';
import { CreateFeatureDto } from '../../subscriptions/dto/create-feature.dto';
import { CreatePlanDto } from '../../subscriptions/dto/create-plan.dto';
import { IssueLicenseDto } from '../../subscriptions/dto/issue-license.dto';
import { ManualSubscriptionDto } from '../../subscriptions/dto/manual-subscription.dto';
import { UpdateFeatureDto } from '../../subscriptions/dto/update-feature.dto';
import { UpdatePlanDto } from '../../subscriptions/dto/update-plan.dto';
import { UpdateSubscriptionDto } from '../../subscriptions/dto/update-subscription.dto';
import { SubscriptionsService } from '../../subscriptions/subscriptions.service';

@UseGuards(AdminTokenGuard)
@Controller('admin')
export class AdminSubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post('features')
  createFeature(@Body() dto: CreateFeatureDto) {
    return this.subscriptionsService.createFeature(dto);
  }

  @Get('features')
  findFeatures() {
    return this.subscriptionsService.findFeatures();
  }

  @Get('features/:id')
  findFeature(@Param('id') id: string) {
    return this.subscriptionsService.findFeature(id);
  }

  @Patch('features/:id')
  updateFeature(@Param('id') id: string, @Body() dto: UpdateFeatureDto) {
    return this.subscriptionsService.updateFeature(id, dto);
  }

  @Delete('features/:id')
  deleteFeature(@Param('id') id: string) {
    return this.subscriptionsService.deleteFeature(id);
  }

  @Post('plans')
  createPlan(@Body() dto: CreatePlanDto) {
    return this.subscriptionsService.createPlan(dto);
  }

  @Get('plans')
  findPlans() {
    return this.subscriptionsService.findPlans();
  }

  @Get('plans/:id')
  findPlan(@Param('id') id: string) {
    return this.subscriptionsService.findPlan(id);
  }

  @Patch('plans/:id')
  updatePlan(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.subscriptionsService.updatePlan(id, dto);
  }

  @Delete('plans/:id')
  deletePlan(@Param('id') id: string) {
    return this.subscriptionsService.deletePlan(id);
  }

  @Get('subscriptions')
  findSubscriptions(@Query('tenantId') tenantId?: string) {
    return this.subscriptionsService.findSubscriptions(tenantId);
  }

  @Get('subscriptions/:id')
  findSubscription(@Param('id') id: string) {
    return this.subscriptionsService.findSubscription(id);
  }

  @Patch('subscriptions/:id')
  updateSubscription(
    @Param('id') id: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.updateSubscription(id, dto);
  }

  @Post('subscriptions/manual')
  createManualSubscription(@Body() dto: ManualSubscriptionDto) {
    return this.subscriptionsService.createManualSubscription(dto);
  }

  @Post('tenants/:tenantId/subscription/manual/cancel')
  cancelManualSubscription(@Param('tenantId') tenantId: string) {
    return this.subscriptionsService.cancelManualSubscription(tenantId);
  }

  @Post('licenses')
  issueLicense(@Body() dto: IssueLicenseDto) {
    return this.subscriptionsService.issueLicense(dto);
  }

  @Post('licenses/activate')
  activateLicense(@Body() dto: ActivateLicenseDto) {
    return this.subscriptionsService.activateLicense(dto);
  }

  @Get('licenses')
  findLicenses(@Query('tenantId') tenantId: string) {
    return this.subscriptionsService.findLicenses(tenantId);
  }

  @Post('licenses/:id/revoke')
  revokeLicense(@Param('id') id: string) {
    return this.subscriptionsService.revokeLicense(id);
  }
}
