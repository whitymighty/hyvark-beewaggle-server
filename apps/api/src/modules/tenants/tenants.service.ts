import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, IsNull, Not, Repository } from 'typeorm';

import { UsageMeter } from '../analytics/entities/usage-meter.entity';
import { AuditLog } from '../audit/entities/audit-log.entity';
import { BillingEvent } from '../billing/entities/billing-event.entity';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { DeviceToken } from '../device-tokens/entities/device-token.entity';
import { Entitlement } from '../entitlements/entities/entitlement.entity';
import { NormalizedEvent } from '../events/entities/normalized-event.entity';
import { Rule } from '../rules/entities/rule.entity';
import { Source } from '../sources/entities/source.entity';
import { License } from '../subscriptions/entities/license.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { Template } from '../templates/entities/template.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { RequestTenantDeletionDto } from './dto/request-tenant-deletion.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { Tenant } from './entities/tenant.entity';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenants: Repository<Tenant>,
    @InjectRepository(Source)
    private readonly sources: Repository<Source>,
    @InjectRepository(Subscription)
    private readonly subscriptions: Repository<Subscription>,
    @InjectRepository(License)
    private readonly licenses: Repository<License>,
    @InjectRepository(Entitlement)
    private readonly entitlements: Repository<Entitlement>,
    @InjectRepository(Rule)
    private readonly rules: Repository<Rule>,
    @InjectRepository(Template)
    private readonly templates: Repository<Template>,
    @InjectRepository(ChannelConnection)
    private readonly channelConnections: Repository<ChannelConnection>,
    @InjectRepository(Contact)
    private readonly contacts: Repository<Contact>,
    @InjectRepository(DeviceToken)
    private readonly deviceTokens: Repository<DeviceToken>,
    @InjectRepository(NormalizedEvent)
    private readonly events: Repository<NormalizedEvent>,
    @InjectRepository(Delivery)
    private readonly deliveries: Repository<Delivery>,
    @InjectRepository(UsageMeter)
    private readonly usageMeters: Repository<UsageMeter>,
    @InjectRepository(AuditLog)
    private readonly auditLogs: Repository<AuditLog>,
    @InjectRepository(BillingEvent)
    private readonly billingEvents: Repository<BillingEvent>,
  ) {}

  create(dto: CreateTenantDto) {
    return this.tenants.save(
      this.tenants.create({
        name: dto.name,
        primaryEmail: dto.primaryEmail ?? null,
        metadata: dto.metadata ?? {},
      }),
    );
  }

  findAll(params: {
    search?: string;
    deletionStatus?: 'active' | 'deletion_requested';
    limit?: number;
    offset?: number;
  }) {
    const where: FindOptionsWhere<Tenant> = {};

    if (params.search) {
      where.name = ILike(`%${params.search}%`);
    }

    if (params.deletionStatus === 'active') {
      where.deletionRequestedAt = IsNull();
    }

    if (params.deletionStatus === 'deletion_requested') {
      where.deletionRequestedAt = Not(IsNull());
    }

    return this.tenants.find({
      where,
      order: { createdAt: 'DESC' },
      take: Math.min(params.limit ?? 50, 100),
      skip: params.offset ?? 0,
    });
  }

  async findOne(id: string) {
    const tenant = await this.tenants.findOne({ where: { id } });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async update(id: string, dto: UpdateTenantDto) {
    const tenant = await this.findOne(id);

    return this.tenants.save({
      ...tenant,
      ...dto,
      primaryEmail: dto.primaryEmail ?? tenant.primaryEmail,
      metadata: dto.metadata ?? tenant.metadata,
    });
  }

  async requestDeletion(id: string, dto: RequestTenantDeletionDto) {
    const tenant = await this.findOne(id);
    const deletionRequestedAt = new Date();
    const scheduledDeletionAt = new Date(
      deletionRequestedAt.getTime() + 30 * 24 * 60 * 60 * 1000,
    );

    return this.tenants.save({
      ...tenant,
      deletionRequestedAt,
      scheduledDeletionAt,
      metadata: {
        ...tenant.metadata,
        deletionReason: dto.reason ?? null,
      },
    });
  }

  async cancelDeletion(id: string) {
    const tenant = await this.findOne(id);

    return this.tenants.save({
      ...tenant,
      deletionRequestedAt: null,
      scheduledDeletionAt: null,
      metadata: {
        ...tenant.metadata,
        deletionReason: null,
      },
    });
  }

  async hardDelete(id: string) {
    const tenant = await this.findOne(id);

    await this.tenants.remove(tenant);

    return {
      id,
      deleted: true,
    };
  }

  async findSubscription(id: string) {
    await this.findOne(id);

    return this.subscriptions.findOne({
      where: { tenantId: id },
      relations: { plan: { selectedFeatures: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findSources(id: string) {
    await this.findOne(id);

    return this.sources.find({
      where: { tenantId: id },
      order: { createdAt: 'DESC' },
    });
  }

  async findLicenses(id: string) {
    await this.findOne(id);

    return this.licenses.find({
      where: { tenantId: id },
      relations: { activations: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findEntitlements(id: string) {
    await this.findOne(id);

    return this.entitlements.find({
      where: { tenantId: id },
      order: { createdAt: 'DESC' },
    });
  }

  async findRules(id: string, sourceId?: string) {
    await this.findOne(id);

    return this.rules.find({
      where: {
        tenantId: id,
        ...(sourceId ? { sourceId } : {}),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findTemplates(id: string) {
    await this.findOne(id);

    return this.templates.find({
      where: { tenantId: id },
      order: { createdAt: 'DESC' },
    });
  }

  async findChannelConnections(id: string, sourceId?: string) {
    await this.findOne(id);

    const rows = await this.channelConnections.find({
      where: {
        tenantId: id,
        ...(sourceId ? { sourceId } : {}),
      },
      order: { createdAt: 'DESC' },
    });

    return rows.map((connection) => ({
      ...connection,
      encryptedCredentials: undefined,
      hasCredentials: Boolean(connection.encryptedCredentials),
    }));
  }

  async findContacts(id: string, sourceId?: string) {
    await this.findOne(id);

    return this.contacts.find({
      where: {
        tenantId: id,
        ...(sourceId ? { sourceId } : {}),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findDeviceTokens(id: string, sourceId?: string) {
    await this.findOne(id);

    return this.deviceTokens.find({
      where: {
        tenantId: id,
        ...(sourceId ? { sourceId } : {}),
      },
      order: { createdAt: 'DESC' },
      select: {
        id: true,
        tenantId: true,
        sourceId: true,
        contactId: true,
        externalContactId: true,
        provider: true,
        tokenHash: true,
        platform: true,
        appIdentifier: true,
        locale: true,
        timezone: true,
        enabled: true,
        metadata: true,
        lastSeenAt: true,
        revokedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findEvents(id: string, sourceId?: string, limit = 50) {
    await this.findOne(id);

    return this.events.find({
      where: {
        tenantId: id,
        ...(sourceId ? { sourceId } : {}),
      },
      order: { receivedAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }

  async findDeliveries(id: string, sourceId?: string, limit = 50) {
    await this.findOne(id);

    return this.deliveries.find({
      where: {
        tenantId: id,
        ...(sourceId ? { sourceId } : {}),
      },
      relations: { attempts: true },
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }

  async findUsage(id: string) {
    await this.findOne(id);

    return this.usageMeters.find({
      where: { tenantId: id },
      order: { periodStart: 'DESC' },
      take: 100,
    });
  }

  async findAuditLogs(id: string) {
    await this.findOne(id);

    return this.auditLogs.find({
      where: { tenantId: id },
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }

  async findBillingEvents(id: string) {
    await this.findOne(id);

    return this.billingEvents.find({
      where: { tenantId: id },
      order: { receivedAt: 'DESC' },
      take: 100,
    });
  }
}
