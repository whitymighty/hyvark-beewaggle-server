import { Controller, Get, Query } from '@nestjs/common';

import { BillingProvider } from '../../common/enums/billing-provider.enum';
import { BillingService } from './billing.service';

@Controller('billing-events')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get()
  findEvents(
    @Query('tenantId') tenantId?: string,
    @Query('provider') provider?: BillingProvider,
  ) {
    return this.billingService.findEvents(tenantId, provider);
  }
}
