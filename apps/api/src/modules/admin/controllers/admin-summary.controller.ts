import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { AdminService } from '../admin.service';

@UseGuards(AdminTokenGuard)
@Controller('admin')
export class AdminSummaryController {
  constructor(private readonly adminService: AdminService) {}

  @Get('summary')
  summary() {
    return this.adminService.summary();
  }

  @Get('analytics/deliveries')
  deliveryAnalytics(
    @Query('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('channelType') channelType?: string,
    @Query('sourceId') sourceId?: string,
  ) {
    return this.adminService.deliveryAnalytics({
      tenantId,
      from,
      to,
      channelType,
      sourceId,
    });
  }
}
