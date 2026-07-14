import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { BillingProvider } from '../../common/enums/billing-provider.enum';
import { BillingEvent } from './entities/billing-event.entity';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(BillingEvent)
    private readonly billingEvents: Repository<BillingEvent>,
  ) {}

  findEvents(tenantId?: string, provider?: BillingProvider) {
    return this.billingEvents.find({
      where: {
        ...(tenantId ? { tenantId } : {}),
        ...(provider ? { provider } : {}),
      },
      order: { receivedAt: 'DESC' },
      take: 100,
    });
  }
}
