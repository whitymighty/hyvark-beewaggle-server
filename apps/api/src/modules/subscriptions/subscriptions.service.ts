import { createHash, randomBytes } from 'crypto';

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { BillingProvider } from '../../common/enums/billing-provider.enum';
import {
  LicenseStatus,
  SubscriptionStatus,
} from '../../common/enums/subscription.enum';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { CreateFeatureDto } from './dto/create-feature.dto';
import { CreatePlanDto } from './dto/create-plan.dto';
import { IssueLicenseDto } from './dto/issue-license.dto';
import { ManualSubscriptionDto } from './dto/manual-subscription.dto';
import { UpdateFeatureDto } from './dto/update-feature.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { Feature } from './entities/feature.entity';
import { LicenseActivation } from './entities/license-activation.entity';
import { License } from './entities/license.entity';
import { Plan } from './entities/plan.entity';
import { Subscription } from './entities/subscription.entity';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Plan)
    private readonly plans: Repository<Plan>,
    @InjectRepository(Feature)
    private readonly features: Repository<Feature>,
    @InjectRepository(Subscription)
    private readonly subscriptions: Repository<Subscription>,
    @InjectRepository(License)
    private readonly licenses: Repository<License>,
    @InjectRepository(LicenseActivation)
    private readonly activations: Repository<LicenseActivation>,
  ) {}

  async createFeature(dto: CreateFeatureDto) {
    return this.features.save(
      this.features.create({
        key: dto.key,
        name: dto.name,
        category: dto.category,
        description: dto.description ?? null,
        active: dto.active ?? true,
        metadata: dto.metadata ?? {},
      }),
    );
  }

  findFeatures() {
    return this.features.find({ order: { category: 'ASC', name: 'ASC' } });
  }

  async findFeature(id: string) {
    const feature = await this.features.findOne({ where: { id } });

    if (!feature) {
      throw new NotFoundException('Feature not found');
    }

    return feature;
  }

  async updateFeature(id: string, dto: UpdateFeatureDto) {
    const feature = await this.findFeature(id);

    return this.features.save({
      ...feature,
      ...dto,
      description: dto.description ?? feature.description,
      active: dto.active ?? feature.active,
      metadata: dto.metadata ?? feature.metadata,
    });
  }

  async deleteFeature(id: string) {
    const feature = await this.findFeature(id);
    await this.features.remove(feature);

    return { id, deleted: true };
  }

  async createPlan(dto: CreatePlanDto) {
    const selectedFeatures = await this.resolveFeatures(dto.featureKeys);

    return this.plans.save(
      this.plans.create({
        key: dto.key,
        name: dto.name,
        description: dto.description ?? null,
        selectedFeatures,
        limits: dto.limits ?? {},
        billingInterval: dto.billingInterval ?? null,
        visible: dto.visible ?? true,
        metadata: dto.metadata ?? {},
      }),
    );
  }

  findPlans() {
    return this.plans.find({
      relations: { selectedFeatures: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findPlan(id: string) {
    const plan = await this.plans.findOne({
      where: { id },
      relations: { selectedFeatures: true },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return plan;
  }

  async updatePlan(id: string, dto: UpdatePlanDto) {
    const plan = await this.findPlan(id);
    const selectedFeatures =
      dto.featureKeys === undefined
        ? plan.selectedFeatures
        : await this.resolveFeatures(dto.featureKeys);
    const planUpdates: Partial<UpdatePlanDto> = { ...dto };
    delete planUpdates.featureKeys;

    return this.plans.save({
      ...plan,
      ...planUpdates,
      description: dto.description ?? plan.description,
      selectedFeatures,
      limits: dto.limits ?? plan.limits,
      billingInterval: dto.billingInterval ?? plan.billingInterval,
      visible: dto.visible ?? plan.visible,
      metadata: dto.metadata ?? plan.metadata,
    });
  }

  async deletePlan(id: string) {
    const plan = await this.findPlan(id);
    const subscriptionCount = await this.subscriptions.count({
      where: { planId: id },
    });

    if (subscriptionCount > 0) {
      throw new ConflictException(
        'Cannot delete a plan with existing subscriptions',
      );
    }

    await this.plans.remove(plan);

    return { id, deleted: true };
  }

  findSubscriptions(tenantId?: string) {
    return this.subscriptions.find({
      where: tenantId ? { tenantId } : {},
      relations: { plan: { selectedFeatures: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findSubscription(id: string) {
    const subscription = await this.subscriptions.findOne({
      where: { id },
      relations: { plan: { selectedFeatures: true } },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  async createManualSubscription(dto: ManualSubscriptionDto) {
    const plan = await this.plans.findOne({
      where: { key: dto.planKey },
      relations: { selectedFeatures: true },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const existing = await this.subscriptions.findOne({
      where: { tenantId: dto.tenantId, billingProvider: BillingProvider.Manual },
    });

    return this.subscriptions.save(
      this.subscriptions.create({
        id: existing?.id,
        tenantId: dto.tenantId,
        planId: plan.id,
        billingProvider: BillingProvider.Manual,
        status: dto.status ?? SubscriptionStatus.ManualGrant,
        externalCustomerId: null,
        externalSubscriptionId: `manual:${dto.tenantId}`,
        currentPeriodStart: existing?.currentPeriodStart ?? new Date(),
        currentPeriodEnd: dto.expiresAt ? new Date(dto.expiresAt) : null,
        metadata: {},
      }),
    );
  }

  async updateSubscription(id: string, dto: UpdateSubscriptionDto) {
    const subscription = await this.findSubscription(id);

    return this.subscriptions.save({
      ...subscription,
      planId: dto.planId ?? subscription.planId,
      status: dto.status ?? subscription.status,
      currentPeriodEnd:
        dto.expiresAt === undefined
          ? subscription.currentPeriodEnd
          : dto.expiresAt
            ? new Date(dto.expiresAt)
            : null,
    });
  }

  async cancelManualSubscription(tenantId: string) {
    const subscription = await this.subscriptions.findOne({
      where: { tenantId, billingProvider: BillingProvider.Manual },
    });

    if (!subscription) {
      throw new NotFoundException('Manual subscription not found');
    }

    return this.subscriptions.save({
      ...subscription,
      status: SubscriptionStatus.Cancelled,
      cancelledAt: new Date(),
    });
  }

  async issueLicense(dto: IssueLicenseDto) {
    const rawLicenseKey = `bw_lic_${randomBytes(32).toString('hex')}`;
    const license = await this.licenses.save(
      this.licenses.create({
        tenantId: dto.tenantId,
        subscriptionId: dto.subscriptionId ?? null,
        licenseKeyHash: this.hash(rawLicenseKey),
        status: LicenseStatus.Active,
        activationLimit: dto.activationLimit ?? 1,
        activationCount: 0,
      }),
    );

    return {
      license,
      licenseKey: rawLicenseKey,
    };
  }

  findLicenses(tenantId: string) {
    return this.licenses.find({
      where: { tenantId },
      relations: { activations: true },
      order: { createdAt: 'DESC' },
    });
  }

  async revokeLicense(id: string) {
    const license = await this.licenses.findOne({ where: { id } });

    if (!license) {
      throw new NotFoundException('License not found');
    }

    return this.licenses.save({
      ...license,
      status: LicenseStatus.Revoked,
      revokedAt: new Date(),
    });
  }

  async activateLicense(dto: ActivateLicenseDto) {
    const licenseKeyHash = this.hash(dto.licenseKey);
    const license = await this.licenses.findOne({
      where: { licenseKeyHash },
      relations: { activations: true },
    });

    if (!license || license.status !== LicenseStatus.Active) {
      throw new NotFoundException('License not found');
    }

    if (license.expiresAt && license.expiresAt <= new Date()) {
      throw new ConflictException('License expired');
    }

    const siteHash = this.hash(dto.siteUrl.toLowerCase());
    const existing = await this.activations.findOne({
      where: {
        licenseId: license.id,
        siteHash,
      },
    });

    if (existing) {
      existing.lastSeenAt = new Date();
      return this.activations.save(existing);
    }

    if (license.activationCount >= license.activationLimit) {
      throw new ConflictException('License activation limit reached');
    }

    const activation = await this.activations.save(
      this.activations.create({
        licenseId: license.id,
        tenantId: dto.tenantId,
        sourceId: dto.sourceId ?? null,
        siteUrl: dto.siteUrl,
        siteHash,
        lastSeenAt: new Date(),
      }),
    );

    await this.licenses.update(license.id, {
      activationCount: license.activationCount + 1,
    });

    return activation;
  }

  private hash(value: string) {
    return createHash('sha256').update(value).digest('hex');
  }

  private async resolveFeatures(featureKeys?: string[]) {
    if (!featureKeys?.length) {
      return [];
    }

    const uniqueKeys = [...new Set(featureKeys)];
    const selectedFeatures = await this.features.find({
      where: { key: In(uniqueKeys) },
    });
    const foundKeys = new Set(selectedFeatures.map((feature) => feature.key));
    const missingKeys = uniqueKeys.filter((key) => !foundKeys.has(key));

    if (missingKeys.length > 0) {
      throw new BadRequestException(
        `Unknown feature keys: ${missingKeys.join(', ')}`,
      );
    }

    return selectedFeatures;
  }
}
