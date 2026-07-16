import { randomBytes } from 'crypto';

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { hashToken } from '../../common/crypto/hash-token';
import { SourceStatus } from '../../common/enums/source.enum';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { SourceToken } from '../integrations/entities/source-token.entity';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { DeviceToken } from '../device-tokens/entities/device-token.entity';
import { NormalizedEvent } from '../events/entities/normalized-event.entity';
import { Rule } from '../rules/entities/rule.entity';
import { Template } from '../templates/entities/template.entity';
import { CreateSourceDto } from './dto/create-source.dto';
import { UpdateSourceDto } from './dto/update-source.dto';
import { Source } from './entities/source.entity';

@Injectable()
export class SourcesService {
  constructor(
    private readonly entitlements: EntitlementsService,
    @InjectRepository(Source)
    private readonly sources: Repository<Source>,
    @InjectRepository(SourceToken)
    private readonly sourceTokens: Repository<SourceToken>,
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
  ) {}

  async create(dto: CreateSourceDto) {
    const existing = await this.sources.findOne({
      where: {
        provider: dto.provider,
        externalRef: dto.externalRef,
      },
    });

    if (existing) {
      const reactivated = await this.sources.save({
        ...existing,
        status: SourceStatus.Active,
        name: dto.name ?? existing.name,
        domain: dto.domain ?? existing.domain,
        defaultCurrency: dto.defaultCurrency ?? existing.defaultCurrency,
        timezone: dto.timezone ?? existing.timezone,
        locale: dto.locale ?? existing.locale,
        capabilities: dto.capabilities ?? existing.capabilities,
        metadata: {
          ...existing.metadata,
          ...(dto.metadata ?? {}),
          reconnectedAt: new Date().toISOString(),
          requestedTenantId: dto.tenantId,
        },
        disconnectedAt: null,
        lastSeenAt: new Date(),
      });
      const token = await this.rotateToken(reactivated.id);

      return {
        source: reactivated,
        sourceToken: token.sourceToken,
        reconnected: true,
      };
    }

    const existingSources = await this.sources.count({
      where: { tenantId: dto.tenantId },
    });
    await this.entitlements.assertLimit(
      dto.tenantId,
      'limit.sources',
      existingSources,
    );

    const source = await this.sources.save(
      this.sources.create({
        ...dto,
        status: SourceStatus.Active,
        domain: dto.domain ?? null,
        defaultCurrency: dto.defaultCurrency ?? null,
        timezone: dto.timezone ?? null,
        locale: dto.locale ?? null,
        capabilities: dto.capabilities ?? {},
        metadata: dto.metadata ?? {},
      }),
    );

    const rawToken = `bw_src_${randomBytes(32).toString('hex')}`;
    await this.sourceTokens.save(
      this.sourceTokens.create({
        tenantId: source.tenantId,
        sourceId: source.id,
        tokenHash: hashToken(rawToken),
        name: `${source.name} ingestion token`,
        active: true,
      }),
    );

    return {
      source,
      sourceToken: rawToken,
      reconnected: false,
    };
  }

  findAll(tenantId: string, provider?: string, status?: SourceStatus) {
    return this.sources.find({
      where: {
        tenantId,
        ...(provider ? { provider: provider as never } : {}),
        ...(status ? { status } : {}),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const source = await this.sources.findOne({ where: { id } });

    if (!source) {
      throw new NotFoundException('Source not found');
    }

    return source;
  }

  async update(id: string, dto: UpdateSourceDto) {
    const source = await this.findOne(id);

    return this.sources.save({
      ...source,
      name: dto.name ?? source.name,
      domain: dto.domain ?? source.domain,
      defaultCurrency: dto.defaultCurrency ?? source.defaultCurrency,
      timezone: dto.timezone ?? source.timezone,
      locale: dto.locale ?? source.locale,
      capabilities: dto.capabilities ?? source.capabilities,
      metadata: dto.metadata ?? source.metadata,
    });
  }

  async disconnect(id: string) {
    const source = await this.findOne(id);
    await this.sourceTokens.update({ sourceId: id }, { active: false });

    return this.sources.save({
      ...source,
      status: SourceStatus.Disconnected,
      disconnectedAt: new Date(),
    });
  }

  async rotateToken(id: string) {
    const source = await this.findOne(id);
    await this.sourceTokens.update({ sourceId: id }, { active: false });

    const rawToken = `bw_src_${randomBytes(32).toString('hex')}`;
    await this.sourceTokens.save(
      this.sourceTokens.create({
        tenantId: source.tenantId,
        sourceId: source.id,
        tokenHash: hashToken(rawToken),
        name: `${source.name} rotated ingestion token`,
        active: true,
      }),
    );

    return {
      sourceId: source.id,
      sourceToken: rawToken,
    };
  }

  async findRules(id: string) {
    await this.findOne(id);
    return this.rules.find({ where: { sourceId: id }, order: { createdAt: 'DESC' } });
  }

  async findTemplates(id: string) {
    const source = await this.findOne(id);
    return this.templates.find({
      where: { tenantId: source.tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async findChannelConnections(id: string) {
    await this.findOne(id);
    const rows = await this.channelConnections.find({
      where: { sourceId: id },
      order: { createdAt: 'DESC' },
    });

    return rows.map((connection) => ({
      ...connection,
      encryptedCredentials: undefined,
      hasCredentials: Boolean(connection.encryptedCredentials),
    }));
  }

  async findContacts(id: string) {
    await this.findOne(id);
    return this.contacts.find({ where: { sourceId: id }, order: { createdAt: 'DESC' } });
  }

  async findDeviceTokens(id: string) {
    await this.findOne(id);
    return this.deviceTokens.find({
      where: { sourceId: id },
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

  async findEvents(id: string, limit = 50) {
    await this.findOne(id);
    return this.events.find({
      where: { sourceId: id },
      order: { receivedAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }

  async findDeliveries(id: string, limit = 50) {
    await this.findOne(id);
    return this.deliveries.find({
      where: { sourceId: id },
      relations: { attempts: true },
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }
}
