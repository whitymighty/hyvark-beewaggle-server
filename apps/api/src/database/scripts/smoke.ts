import 'reflect-metadata';
import { randomBytes, createHash } from 'crypto';

import { AppDataSource } from '../data-source';
import { hashToken } from '../../common/crypto/hash-token';
import {
  ChannelProvider,
  ChannelType,
} from '../../common/enums/channel.enum';
import { DeliveryStatus } from '../../common/enums/delivery.enum';
import { EligibilityStatus, EventPurpose } from '../../common/enums/event.enum';
import { RuleStatus } from '../../common/enums/rule.enum';
import {
  SourceProvider,
  SourceStatus,
  SourceType,
} from '../../common/enums/source.enum';
import { ChannelConnection } from '../../modules/channels/entities/channel-connection.entity';
import { Delivery } from '../../modules/deliveries/entities/delivery.entity';
import { NormalizedEvent } from '../../modules/events/entities/normalized-event.entity';
import { SourceToken } from '../../modules/integrations/entities/source-token.entity';
import { Rule } from '../../modules/rules/entities/rule.entity';
import { Source } from '../../modules/sources/entities/source.entity';
import { Template } from '../../modules/templates/entities/template.entity';
import { Tenant } from '../../modules/tenants/entities/tenant.entity';

async function smoke() {
  await AppDataSource.initialize();

  const tenants = AppDataSource.getRepository(Tenant);
  const sources = AppDataSource.getRepository(Source);
  const sourceTokens = AppDataSource.getRepository(SourceToken);
  const templates = AppDataSource.getRepository(Template);
  const rules = AppDataSource.getRepository(Rule);
  const events = AppDataSource.getRepository(NormalizedEvent);
  const connections = AppDataSource.getRepository(ChannelConnection);
  const deliveries = AppDataSource.getRepository(Delivery);

  const suffix = randomBytes(4).toString('hex');
  const tenant = await tenants.save(
    tenants.create({
      name: `Smoke Tenant ${suffix}`,
      primaryEmail: `merchant-${suffix}@example.com`,
      metadata: {},
    }),
  );

  const source = await sources.save(
    sources.create({
      tenantId: tenant.id,
      type: SourceType.Commerce,
      provider: SourceProvider.WooCommerce,
      name: `Smoke Store ${suffix}`,
      externalRef: `smoke-${suffix}`,
      status: SourceStatus.Active,
      domain: 'example.com',
      defaultCurrency: 'QAR',
      timezone: 'Asia/Qatar',
      locale: 'en',
      capabilities: {},
      metadata: {},
    }),
  );

  const rawSourceToken = `bw_src_${randomBytes(32).toString('hex')}`;
  await sourceTokens.save(
    sourceTokens.create({
      tenantId: tenant.id,
      sourceId: source.id,
      tokenHash: hashToken(rawSourceToken),
      name: 'Smoke source token',
      active: true,
    }),
  );

  const template = await templates.save(
    templates.create({
      tenantId: tenant.id,
      key: `smoke_tracking_${suffix}`,
      name: 'Smoke Tracking',
      channelType: ChannelType.Email,
      purpose: EventPurpose.Transactional,
      locale: 'default',
      subject: 'Order {{ data.order.number }} is on the way',
      htmlBody: '<p>Track it here: {{ data.order.trackingUrl }}</p>',
      textBody: 'Track it here: {{ data.order.trackingUrl }}',
      payload: {},
      metadata: {},
      active: true,
    }),
  );

  const connection = await connections.save(
    connections.create({
      tenantId: tenant.id,
      sourceId: source.id,
      type: ChannelType.Email,
      provider: ChannelProvider.MerchantEmail,
      name: 'Merchant email',
      enabled: true,
      settings: {},
      metadata: {},
    }),
  );

  const rule = await rules.save(
    rules.create({
      tenantId: tenant.id,
      sourceId: source.id,
      name: 'Smoke tracking email',
      eventType: 'commerce.shipment.tracking_added',
      purpose: EventPurpose.Transactional,
      status: RuleStatus.Enabled,
      conditions: [
        {
          field: 'data.order.trackingUrl',
          operator: 'exists',
        },
      ],
      actions: [
        {
          channelType: ChannelType.Email,
          templateId: template.id,
          channelConnectionId: connection.id,
        },
      ],
      delaySeconds: 0,
      priority: 0,
      metadata: {},
    }),
  );

  const event = await events.save(
    events.create({
      tenantId: tenant.id,
      sourceId: source.id,
      schemaVersion: '2026-05-01',
      idempotencyKey: `smoke:${suffix}:${createHash('sha1')
        .update(source.id)
        .digest('hex')}`,
      eventType: 'commerce.shipment.tracking_added',
      purpose: EventPurpose.Transactional,
      subjectType: 'order',
      subjectExternalId: '10045',
      recipient: {
        externalId: 'customer_123',
        email: 'buyer@example.com',
      },
      eligibility: [
        {
          channel: ChannelType.Email,
          purpose: EventPurpose.Transactional,
          status: EligibilityStatus.Allowed,
        },
      ],
      data: {
        order: {
          number: '10045',
          trackingUrl: 'https://example.com/track/10045',
        },
      },
      metadata: {},
      occurredAt: new Date(),
    }),
  );

  const delivery = await deliveries.save(
    deliveries.create({
      tenantId: tenant.id,
      sourceId: source.id,
      eventId: event.id,
      ruleId: rule.id,
      templateId: template.id,
      channelConnectionId: connection.id,
      channelType: ChannelType.Email,
      purpose: EventPurpose.Transactional,
      status: DeliveryStatus.Queued,
      recipient: event.recipient,
      renderedContent: {
        subject: 'Order 10045 is on the way',
        htmlBody:
          '<p>Track it here: https://example.com/track/10045</p>',
        textBody: 'Track it here: https://example.com/track/10045',
      },
      metadata: {},
      scheduledAt: new Date(),
    }),
  );

  console.log(
    JSON.stringify(
      {
        tenantId: tenant.id,
        sourceId: source.id,
        sourceTokenPreview: `${rawSourceToken.slice(0, 12)}...`,
        ruleId: rule.id,
        templateId: template.id,
        eventId: event.id,
        deliveryId: delivery.id,
      },
      null,
      2,
    ),
  );

  await AppDataSource.destroy();
}

void smoke().catch(async (error) => {
  console.error(error);

  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }

  process.exit(1);
});
