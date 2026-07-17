import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { JsonObject, JsonValue } from '../../common/types/json-object.type';
import { SubscriptionStatus } from '../../common/enums/subscription.enum';
import { UsageMeter } from '../analytics/entities/usage-meter.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { Entitlement } from './entities/entitlement.entity';

export interface TenantAccess {
  plan: {
    id: string;
    key: string;
    name: string;
  } | null;
  subscriptionStatus: SubscriptionStatus | null;
  features: JsonObject;
  limits: JsonObject;
  overrides: Record<string, JsonValue>;
  usage: Record<string, string>;
}

@Injectable()
export class EntitlementsService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Entitlement)
    private readonly entitlements: Repository<Entitlement>,
    @InjectRepository(Subscription)
    private readonly subscriptions: Repository<Subscription>,
    @InjectRepository(UsageMeter)
    private readonly usageMeters: Repository<UsageMeter>,
  ) {}

  async getAccess(tenantId: string): Promise<TenantAccess> {
    const subscription = await this.subscriptions.findOne({
      where: [
        { tenantId, status: SubscriptionStatus.Active },
        { tenantId, status: SubscriptionStatus.Trialing },
        { tenantId, status: SubscriptionStatus.ManualGrant },
      ],
      relations: {
        plan: {
          selectedFeatures: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });
    const activeSubscription =
      subscription?.currentPeriodEnd &&
      subscription.currentPeriodEnd.getTime() <= Date.now()
        ? null
        : subscription;
    const overrides = await this.entitlements.find({
      where: { tenantId },
    });
    const usage = await this.currentUsage(tenantId);

    const selectedFeatures = Object.fromEntries(
      (activeSubscription?.plan?.selectedFeatures ?? [])
        .filter((feature) => feature.active)
        .map((feature) => [feature.key, true]),
    );

    return {
      plan: activeSubscription?.plan
        ? {
            id: activeSubscription.plan.id,
            key: activeSubscription.plan.key,
            name: activeSubscription.plan.name,
          }
        : null,
      subscriptionStatus: activeSubscription?.status ?? null,
      features: selectedFeatures,
      limits: activeSubscription?.plan?.limits ?? {},
      overrides: Object.fromEntries(
        overrides
          .filter(
            (override) =>
              !override.expiresAt || override.expiresAt.getTime() > Date.now(),
          )
          .map((override) => [override.key, override.value]),
      ),
      usage,
    };
  }

  listOverrides(tenantId: string) {
    return this.entitlements.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async setOverride(
    tenantId: string,
    key: string,
    value: JsonValue,
    expiresAt?: string,
  ) {
    const existing = await this.entitlements.findOne({
      where: { tenantId, key },
    });

    return this.entitlements.save(
      this.entitlements.create({
        id: existing?.id,
        tenantId,
        key,
        value,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      }),
    );
  }

  async removeOverride(tenantId: string, key: string) {
    const existing = await this.entitlements.findOne({
      where: { tenantId, key },
    });

    if (existing) {
      await this.entitlements.remove(existing);
    }

    return { tenantId, key, deleted: true };
  }

  async assertFeature(tenantId: string, key: string) {
    if (this.isUnrestricted()) {
      return;
    }

    const access = await this.getAccess(tenantId);
    const override = access.overrides[key];
    const featureValue = override ?? this.readPath(access.features, key);

    if (featureValue !== true) {
      throw new ForbiddenException(`Feature not available: ${key}`);
    }
  }

  async assertLimit(tenantId: string, key: string, currentValue: number) {
    if (this.isUnrestricted()) {
      return;
    }

    const access = await this.getAccess(tenantId);
    const override = access.overrides[key];
    const limitValue = override ?? this.readPath(access.limits, key);

    if (limitValue === null || limitValue === undefined) {
      return;
    }

    if (Number(currentValue) >= Number(limitValue)) {
      throw new ForbiddenException(`Limit reached: ${key}`);
    }
  }

  async incrementUsage(tenantId: string, key: string, amount = 1) {
    if (this.isUnrestricted()) {
      return null;
    }

    const { periodStart, periodEnd } = this.currentMonthWindow();
    const existing = await this.usageMeters.findOne({
      where: {
        tenantId,
        key,
        periodStart,
        periodEnd,
      },
    });

    if (existing) {
      existing.value = String(BigInt(existing.value) + BigInt(amount));
      return this.usageMeters.save(existing);
    }

    return this.usageMeters.save(
      this.usageMeters.create({
        tenantId,
        key,
        value: String(amount),
        periodStart,
        periodEnd,
      }),
    );
  }

  private async currentUsage(tenantId: string) {
    const { periodStart, periodEnd } = this.currentMonthWindow();
    const rows = await this.usageMeters.find({
      where: {
        tenantId,
        periodStart,
        periodEnd,
      },
    });

    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  }

  private currentMonthWindow() {
    const now = new Date();
    const periodStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );
    const periodEnd = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
    );

    return { periodStart, periodEnd };
  }

  private readPath(source: JsonObject, key: string): JsonValue | undefined {
    const normalized = key.replace(/^feature\./, '').replace(/^limit\./, '');

    return normalized.split('.').reduce<unknown>((current, segment) => {
      if (!current || typeof current !== 'object') {
        return undefined;
      }

      return (current as Record<string, unknown>)[segment];
    }, source) as JsonValue | undefined;
  }

  private isUnrestricted() {
    return this.config.get<string>('app.capabilityMode') === 'unrestricted';
  }
}
