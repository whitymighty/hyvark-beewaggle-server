import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ChannelType } from '../../common/enums/channel.enum';
import { EventPurpose } from '../../common/enums/event.enum';
import { RuleStatus } from '../../common/enums/rule.enum';
import { JsonObject } from '../../common/types/json-object.type';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { Rule } from '../rules/entities/rule.entity';
import { Template } from '../templates/entities/template.entity';
import { Tenant } from '../tenants/entities/tenant.entity';
import {
  AutomationCatalogService,
  AutomationCatalogTemplate,
} from './automation-catalog.service';

export interface SyncSummary {
  tenantId: string;
  catalog: string;
  capabilityMode: string;
  defaultLocale: string;
  templatesCreated: number;
  templatesSkipped: number;
  rulesCreated: number;
  rulesUpdated: number;
  rulesSkipped: number;
  channelsSkipped: Array<{
    channelType: ChannelType;
    reason: string;
  }>;
  featuresSkipped: Array<{
    presetKey: string;
    featureKey: string;
  }>;
}

interface RuleGroup {
  key: string;
  presetKey: string;
  eventType: string;
  audience: string;
  purpose: EventPurpose;
  locale: string;
  templates: Map<ChannelType, Template>;
}

@Injectable()
export class AutomationSyncService {
  constructor(
    private readonly catalog: AutomationCatalogService,
    private readonly config: ConfigService,
    private readonly entitlements: EntitlementsService,
    @InjectRepository(Tenant)
    private readonly tenants: Repository<Tenant>,
    @InjectRepository(Template)
    private readonly templates: Repository<Template>,
    @InjectRepository(Rule)
    private readonly rules: Repository<Rule>,
    @InjectRepository(ChannelConnection)
    private readonly channelConnections: Repository<ChannelConnection>,
  ) {}

  async syncTenant(tenantId: string): Promise<SyncSummary> {
    const tenant = await this.tenants.findOne({ where: { id: tenantId } });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const capabilityMode =
      this.config.get<string>('app.capabilityMode') ?? 'subscription_based';
    const defaultLocale = this.config.get<string>('app.defaultLocale') ?? 'en';
    const summary: SyncSummary = {
      tenantId,
      catalog: this.catalog.getCatalogName(),
      capabilityMode,
      defaultLocale,
      templatesCreated: 0,
      templatesSkipped: 0,
      rulesCreated: 0,
      rulesUpdated: 0,
      rulesSkipped: 0,
      channelsSkipped: [],
      featuresSkipped: [],
    };
    const catalogTemplates = this.catalog.loadTemplates();
    const connections = await this.channelConnections.find({
      where: { tenantId, enabled: true },
      order: { createdAt: 'ASC' },
    });
    const connectionsBySource = this.groupConnectionsBySource(connections);
    const connectionTypes = new Set(connections.map((connection) => connection.type));
    const allowedTemplates = await this.filterByCapabilities(
      tenantId,
      capabilityMode,
      catalogTemplates,
      summary,
    );
    const channelTemplates = allowedTemplates.filter((template) => {
      if (connectionTypes.has(template.channelType)) {
        return true;
      }

      this.pushUniqueChannelSkip(summary, template.channelType);
      return false;
    });
    const tenantTemplates = await this.copyMissingTemplates(
      tenantId,
      channelTemplates,
      summary,
    );
    const ruleGroups = this.groupDefaultLocaleTemplates(
      tenantTemplates,
      defaultLocale,
    );

    await this.syncRules(
      tenantId,
      connectionsBySource,
      ruleGroups,
      summary,
    );

    return summary;
  }

  private async filterByCapabilities(
    tenantId: string,
    capabilityMode: string,
    catalogTemplates: AutomationCatalogTemplate[],
    summary: SyncSummary,
  ) {
    if (capabilityMode === 'unrestricted') {
      return catalogTemplates;
    }

    const access = await this.entitlements.getAccess(tenantId);

    return catalogTemplates.filter((template) => {
      const required = this.requiredFeatures(template);
      const missing = required.filter((featureKey) => {
        return access.overrides[featureKey] !== true && access.features[featureKey] !== true;
      });

      for (const featureKey of missing) {
        summary.featuresSkipped.push({
          presetKey: template.presetKey,
          featureKey,
        });
      }

      return missing.length === 0;
    });
  }

  private async copyMissingTemplates(
    tenantId: string,
    catalogTemplates: AutomationCatalogTemplate[],
    summary: SyncSummary,
  ) {
    const existing = await this.templates.find({ where: { tenantId } });
    const existingByKey = new Map(
      existing.map((template) => [
        this.templateKey(template.key, template.channelType, template.locale),
        template,
      ]),
    );
    const copiedTemplates = [...existing];

    for (const template of catalogTemplates) {
      const key = this.templateKey(
        template.key,
        template.channelType,
        template.locale,
      );
      const existingTemplate = existingByKey.get(key);

      if (existingTemplate) {
        summary.templatesSkipped += 1;
        continue;
      }

      const saved = await this.templates.save(
        this.templates.create({
          tenantId,
          ruleId: null,
          key: template.key,
          name: template.name,
          channelType: template.channelType,
          purpose: template.purpose,
          locale: template.locale,
          subject: template.subject ?? null,
          htmlBody: template.htmlBody ?? null,
          textBody: template.textBody ?? null,
          title: template.title ?? null,
          body: template.body ?? null,
          payload: template.payload ?? {},
          metadata: {
            ...(template.metadata ?? {}),
            presetKey: template.presetKey,
            eventType: template.eventType,
            audience: template.audience,
            locale: template.locale,
            sourceCatalog: this.catalog.getCatalogName(),
            presetVersion: 1,
            isCustomized: false,
          },
          active: true,
        }),
      );

      existingByKey.set(key, saved);
      copiedTemplates.push(saved);
      summary.templatesCreated += 1;
    }

    return copiedTemplates;
  }

  private groupDefaultLocaleTemplates(
    templates: Template[],
    defaultLocale: string,
  ) {
    const groups = new Map<string, RuleGroup>();

    for (const template of templates) {
      const metadata = template.metadata as JsonObject;
      const presetKey = String(metadata.presetKey ?? '');
      const audience = String(metadata.audience ?? '');
      const eventType = String(metadata.eventType ?? '');
      const sourceCatalog = String(metadata.sourceCatalog ?? '');

      if (
        !template.active ||
        template.locale !== defaultLocale ||
        !presetKey ||
        !audience ||
        !eventType ||
        sourceCatalog !== this.catalog.getCatalogName()
      ) {
        continue;
      }

      const key = [
        presetKey,
        eventType,
        audience,
        template.purpose,
        template.locale,
      ].join('|');
      const group =
        groups.get(key) ??
        {
          key,
          presetKey,
          eventType,
          audience,
          purpose: template.purpose,
          locale: template.locale,
          templates: new Map<ChannelType, Template>(),
        };

      group.templates.set(template.channelType, template);
      groups.set(key, group);
    }

    return [...groups.values()];
  }

  private async syncRules(
    tenantId: string,
    connectionsBySource: Map<string, ChannelConnection[]>,
    groups: RuleGroup[],
    summary: SyncSummary,
  ) {
    const existingRules = await this.rules.find({ where: { tenantId } });

    for (const [sourceKey, connections] of connectionsBySource.entries()) {
      const sourceId = sourceKey === 'global' ? null : sourceKey;
      const connectionByType = new Map(
        connections.map((connection) => [connection.type, connection]),
      );

      for (const group of groups) {
        const actions = [...group.templates.entries()]
          .map(([channelType, template]) => {
            const connection = connectionByType.get(channelType);

            if (!connection) {
              return null;
            }

            return {
              channelType,
              templateId: template.id,
              channelConnectionId: connection.id,
              presetKey: group.presetKey,
              audience: group.audience,
            };
          })
          .filter(Boolean) as JsonObject[];

        if (actions.length === 0) {
          summary.rulesSkipped += 1;
          continue;
        }

        const existing = existingRules.find((rule) => {
          const metadata = rule.metadata as JsonObject;

          return (
            rule.sourceId === sourceId &&
            rule.eventType === group.eventType &&
            rule.presetKey === group.presetKey &&
            metadata.sourceCatalog === this.catalog.getCatalogName() &&
            metadata.audience === group.audience &&
            metadata.locale === group.locale
          );
        });

        if (existing && (existing.metadata as JsonObject).isCustomized === true) {
          summary.rulesSkipped += 1;
          continue;
        }

        if (existing) {
          await this.rules.save({
            ...existing,
            purpose: group.purpose,
            actions,
            metadata: {
              ...(existing.metadata as JsonObject),
              lastSyncedAt: new Date().toISOString(),
            },
          });
          summary.rulesUpdated += 1;
          continue;
        }

        const saved = await this.rules.save(
          this.rules.create({
            tenantId,
            sourceId,
            name: this.ruleName(group),
            eventType: group.eventType,
            purpose: group.purpose,
            status: RuleStatus.Enabled,
            conditions: [],
            actions,
            delaySeconds: 0,
            priority: 0,
            presetKey: group.presetKey,
            metadata: {
              sourceCatalog: this.catalog.getCatalogName(),
              audience: group.audience,
              locale: group.locale,
              generatedBy: 'automation_sync',
              isCustomized: false,
              syncedAt: new Date().toISOString(),
            },
          }),
        );

        existingRules.push(saved);
        summary.rulesCreated += 1;
      }
    }
  }

  private groupConnectionsBySource(connections: ChannelConnection[]) {
    const groups = new Map<string, ChannelConnection[]>();

    for (const connection of connections) {
      const key = connection.sourceId ?? 'global';
      const group = groups.get(key) ?? [];

      group.push(connection);
      groups.set(key, group);
    }

    return groups;
  }

  private templateKey(key: string, channelType: ChannelType, locale: string) {
    return `${key}|${channelType}|${locale}`;
  }

  private ruleName(group: RuleGroup) {
    return `${this.humanize(group.presetKey)} - ${this.humanize(
      group.audience,
    )} - ${group.locale}`;
  }

  private humanize(value: string) {
    return value
      .split('_')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  private pushUniqueChannelSkip(summary: SyncSummary, channelType: ChannelType) {
    if (
      summary.channelsSkipped.some((entry) => entry.channelType === channelType)
    ) {
      return;
    }

    summary.channelsSkipped.push({
      channelType,
      reason: 'no_active_channel_connection',
    });
  }

  private requiredFeatures(template: AutomationCatalogTemplate) {
    const features = ['automated_notifications'];

    if (template.channelType === ChannelType.Email) {
      features.push('email_notifications');
    }

    if (template.channelType === ChannelType.Sms) {
      features.push('sms_notifications');
    }

    if (template.channelType === ChannelType.Webhook) {
      features.push('webhook_notifications');
    }

    features.push(this.automationFeature(template));

    return [...new Set(features)];
  }

  private automationFeature(template: AutomationCatalogTemplate) {
    const key = `${template.presetKey} ${template.eventType}`.toLowerCase();

    if (key.includes('registration')) {
      return 'registration_notifications';
    }

    if (key.includes('order.confirmed') || key.includes('order_confirmation')) {
      return 'order_confirmed_notifications';
    }

    if (key.includes('flash_sale')) {
      return 'flash_sale_notifications';
    }

    if (key.includes('welcome')) {
      return 'welcome_series';
    }

    if (
      key.includes('shipment') ||
      key.includes('shipping') ||
      key.includes('delivered') ||
      key.includes('tracking')
    ) {
      return 'shipping_notifications';
    }

    if (key.includes('low_stock')) {
      return 'low_stock_notifications';
    }

    if (key.includes('out_of_stock')) {
      return 'out_of_stock_notifications';
    }

    if (key.includes('back_in_stock')) {
      return 'back_in_stock_notifications';
    }

    if (key.includes('price')) {
      return 'price_drop_alerts';
    }

    if (key.includes('coupon')) {
      return 'coupon_notifications';
    }

    if (
      key.includes('rfq') ||
      key.includes('tender') ||
      key.includes('quote')
    ) {
      return 'rfq_tender_workflows';
    }

    if (
      key.includes('marketplace') ||
      key.includes('vendor') ||
      key.includes('withdrawal')
    ) {
      return 'marketplace_in_app_notifications';
    }

    return 'custom_events';
  }

}
