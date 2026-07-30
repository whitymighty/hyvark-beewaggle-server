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
import { AutomationSyncService } from '../../automations/automation-sync.service';
import { CreateTenantDto } from '../../tenants/dto/create-tenant.dto';
import { RequestTenantDeletionDto } from '../../tenants/dto/request-tenant-deletion.dto';
import { UpdateTenantDto } from '../../tenants/dto/update-tenant.dto';
import { TenantsService } from '../../tenants/tenants.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/tenants')
export class AdminTenantsController {
  constructor(
    private readonly tenantsService: TenantsService,
    private readonly automationSync: AutomationSyncService,
  ) {}

  @Post()
  create(@Body() dto: CreateTenantDto) {
    return this.tenantsService.create(dto);
  }

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('deletionStatus') deletionStatus?: 'active' | 'deletion_requested',
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.tenantsService.findAll({
      search,
      deletionStatus,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
  }

  @Get(':id/subscription')
  findSubscription(@Param('id') id: string) {
    return this.tenantsService.findSubscription(id);
  }

  @Get(':id/sources')
  findSources(@Param('id') id: string) {
    return this.tenantsService.findSources(id);
  }

  @Get(':id/licenses')
  findLicenses(@Param('id') id: string) {
    return this.tenantsService.findLicenses(id);
  }

  @Get(':id/entitlements')
  findEntitlements(@Param('id') id: string) {
    return this.tenantsService.findEntitlements(id);
  }

  @Get(':id/rules')
  findRules(@Param('id') id: string, @Query('sourceId') sourceId?: string) {
    return this.tenantsService.findRules(id, sourceId);
  }

  @Get(':id/templates')
  findTemplates(@Param('id') id: string) {
    return this.tenantsService.findTemplates(id);
  }

  @Get(':id/channel-connections')
  findChannelConnections(
    @Param('id') id: string,
    @Query('sourceId') sourceId?: string,
  ) {
    return this.tenantsService.findChannelConnections(id, sourceId);
  }

  @Get(':id/contacts')
  findContacts(@Param('id') id: string, @Query('sourceId') sourceId?: string) {
    return this.tenantsService.findContacts(id, sourceId);
  }

  @Get(':id/device-tokens')
  findDeviceTokens(
    @Param('id') id: string,
    @Query('sourceId') sourceId?: string,
  ) {
    return this.tenantsService.findDeviceTokens(id, sourceId);
  }

  @Get(':id/events')
  findEvents(
    @Param('id') id: string,
    @Query('sourceId') sourceId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tenantsService.findEvents(
      id,
      sourceId,
      limit ? Number(limit) : undefined,
    );
  }

  @Get(':id/deliveries')
  findDeliveries(
    @Param('id') id: string,
    @Query('sourceId') sourceId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tenantsService.findDeliveries(
      id,
      sourceId,
      limit ? Number(limit) : undefined,
    );
  }

  @Get(':id/usage')
  findUsage(@Param('id') id: string) {
    return this.tenantsService.findUsage(id);
  }

  @Post(':id/automations/sync')
  syncAutomations(@Param('id') id: string) {
    return this.automationSync.syncTenant(id);
  }

  @Get(':id/audit-logs')
  findAuditLogs(@Param('id') id: string) {
    return this.tenantsService.findAuditLogs(id);
  }

  @Get(':id/billing-events')
  findBillingEvents(@Param('id') id: string) {
    return this.tenantsService.findBillingEvents(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tenantsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTenantDto) {
    return this.tenantsService.update(id, dto);
  }

  @Post(':id/deletion-request')
  requestDeletion(
    @Param('id') id: string,
    @Body() dto: RequestTenantDeletionDto,
  ) {
    return this.tenantsService.requestDeletion(id, dto);
  }

  @Post(':id/deletion-cancel')
  cancelDeletion(@Param('id') id: string) {
    return this.tenantsService.cancelDeletion(id);
  }

  @Delete(':id')
  hardDelete(@Param('id') id: string) {
    return this.tenantsService.hardDelete(id);
  }
}
