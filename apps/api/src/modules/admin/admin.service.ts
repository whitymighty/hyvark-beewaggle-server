import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, IsNull, Not, Repository } from 'typeorm';

import { DeliveryStatus } from '../../common/enums/delivery.enum';
import { SourceProvider, SourceStatus } from '../../common/enums/source.enum';
import { SubscriptionStatus } from '../../common/enums/subscription.enum';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { Source } from '../sources/entities/source.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { Tenant } from '../tenants/entities/tenant.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenants: Repository<Tenant>,
    @InjectRepository(Source)
    private readonly sources: Repository<Source>,
    @InjectRepository(Delivery)
    private readonly deliveries: Repository<Delivery>,
    @InjectRepository(Subscription)
    private readonly subscriptions: Repository<Subscription>,
  ) {}

  async summary() {
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const [
      tenantsTotal,
      tenantsDeletionRequested,
      wooSources,
      shopifySources,
      activeSources,
      disconnectedSources,
      deliveriesToday,
      failedDeliveriesToday,
      activeSubscriptions,
      trialingSubscriptions,
      pastDueSubscriptions,
      cancelledSubscriptions,
    ] = await Promise.all([
      this.tenants.count(),
      this.tenants.count({ where: { deletionRequestedAt: Not(IsNull()) } }),
      this.sources.count({ where: { provider: SourceProvider.WooCommerce } }),
      this.sources.count({ where: { provider: SourceProvider.Shopify } }),
      this.sources.count({ where: { status: SourceStatus.Active } }),
      this.sources.count({ where: { status: SourceStatus.Disconnected } }),
      this.deliveries.count({ where: { createdAt: Between(todayStart, new Date()) } }),
      this.deliveries.count({
        where: {
          status: DeliveryStatus.Failed,
          createdAt: Between(todayStart, new Date()),
        },
      }),
      this.subscriptions.count({ where: { status: SubscriptionStatus.Active } }),
      this.subscriptions.count({ where: { status: SubscriptionStatus.Trialing } }),
      this.subscriptions.count({ where: { status: SubscriptionStatus.PastDue } }),
      this.subscriptions.count({ where: { status: SubscriptionStatus.Cancelled } }),
    ]);

    return {
      tenants: {
        total: tenantsTotal,
        active: tenantsTotal - tenantsDeletionRequested,
        deletionRequested: tenantsDeletionRequested,
      },
      sources: {
        woocommerce: wooSources,
        shopify: shopifySources,
        active: activeSources,
        disconnected: disconnectedSources,
      },
      deliveries: {
        today: deliveriesToday,
        failedToday: failedDeliveriesToday,
      },
      subscriptions: {
        active: activeSubscriptions,
        trialing: trialingSubscriptions,
        pastDue: pastDueSubscriptions,
        cancelled: cancelledSubscriptions,
      },
    };
  }

  async deliveryAnalytics(params: {
    tenantId: string;
    from?: string;
    to?: string;
    channelType?: string;
    sourceId?: string;
  }) {
    const from = params.from
      ? new Date(params.from)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = params.to ? new Date(params.to) : new Date();

    const rows = await this.deliveries
      .createQueryBuilder('delivery')
      .select("date_trunc('day', delivery.createdAt)", 'bucketStart')
      .addSelect(
        "count(*) FILTER (WHERE delivery.status = 'sent')",
        'sent',
      )
      .addSelect(
        "count(*) FILTER (WHERE delivery.status = 'failed')",
        'failed',
      )
      .where('delivery.tenant_id = :tenantId', { tenantId: params.tenantId })
      .andWhere('delivery.createdAt BETWEEN :from AND :to', { from, to })
      .andWhere(params.sourceId ? 'delivery.source_id = :sourceId' : '1=1', {
        sourceId: params.sourceId,
      })
      .andWhere(
        params.channelType ? 'delivery.channelType = :channelType' : '1=1',
        { channelType: params.channelType },
      )
      .groupBy('bucketStart')
      .orderBy('bucketStart', 'ASC')
      .getRawMany<{
        bucketStart: Date;
        sent: string;
        failed: string;
      }>();

    return {
      series: rows.map((row) => ({
        bucketStart: row.bucketStart,
        sent: Number(row.sent),
        failed: Number(row.failed),
      })),
    };
  }
}
