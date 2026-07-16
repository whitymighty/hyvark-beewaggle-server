import { createHash } from 'crypto';

import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { IsNull, Not, Repository } from 'typeorm';

import { ChannelType } from '../../common/enums/channel.enum';
import {
  DeliveryAttemptStatus,
  DeliveryStatus,
} from '../../common/enums/delivery.enum';
import { EligibilityStatus, EventPurpose } from '../../common/enums/event.enum';
import { RuleConditionOperator, RuleStatus } from '../../common/enums/rule.enum';
import { JsonObject, JsonValue } from '../../common/types/json-object.type';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { NormalizedEvent } from '../events/entities/normalized-event.entity';
import { Rule } from '../rules/entities/rule.entity';
import { Template } from '../templates/entities/template.entity';
import { CreateManualPushTaskDto } from './dto/create-manual-push-task.dto';
import { Delivery } from './entities/delivery.entity';
import { DeliveryAttempt } from './entities/delivery-attempt.entity';
import { FirebaseFcmService } from './firebase-fcm.service';
import { OoredooRestSmsService } from './ooredoo-rest-sms.service';

interface RuleAction {
  channelType: ChannelType;
  templateId?: string;
  channelConnectionId?: string;
  [key: string]: JsonValue | undefined;
}

interface RuleCondition {
  field: string;
  operator: RuleConditionOperator;
  value?: JsonValue;
  [key: string]: JsonValue | undefined;
}

@Injectable()
export class DeliveriesService {
  constructor(
    private readonly entitlements: EntitlementsService,
    private readonly firebaseFcm: FirebaseFcmService,
    private readonly ooredooRestSms: OoredooRestSmsService,
    @InjectRepository(NormalizedEvent)
    private readonly events: Repository<NormalizedEvent>,
    @InjectRepository(Rule)
    private readonly rules: Repository<Rule>,
    @InjectRepository(Template)
    private readonly templates: Repository<Template>,
    @InjectRepository(ChannelConnection)
    private readonly channelConnections: Repository<ChannelConnection>,
    @InjectRepository(Delivery)
    private readonly deliveries: Repository<Delivery>,
    @InjectRepository(DeliveryAttempt)
    private readonly attempts: Repository<DeliveryAttempt>,
    @InjectQueue('webhooks')
    private readonly webhookQueue: Queue,
    @InjectQueue('sms')
    private readonly smsQueue: Queue,
    @InjectQueue('email-tasks')
    private readonly emailTasksQueue: Queue,
  ) {}

  async evaluateEvent(eventId: string) {
    const event = await this.events.findOne({ where: { id: eventId } });

    if (!event) {
      return { created: 0 };
    }

    const rules = await this.rules.find({
      where: [
        {
          tenantId: event.tenantId,
          sourceId: event.sourceId,
          eventType: event.eventType,
          status: RuleStatus.Enabled,
        },
        {
          tenantId: event.tenantId,
          sourceId: IsNull(),
          eventType: event.eventType,
          status: RuleStatus.Enabled,
        },
      ],
      order: { priority: 'DESC', createdAt: 'ASC' },
    });

    let created = 0;

    for (const rule of rules) {
      if (!this.conditionsMatch(event, rule.conditions as RuleCondition[])) {
        continue;
      }

      for (const action of rule.actions as RuleAction[]) {
        if (!this.isEligible(event, action.channelType)) {
          continue;
        }

        await this.entitlements.assertFeature(
          event.tenantId,
          this.featureKey(action.channelType),
        );
        const currentUsage = await this.currentMonthlyDeliveryUsage(event.tenantId);
        await this.entitlements.assertLimit(
          event.tenantId,
          'limit.monthly_deliveries',
          currentUsage,
        );

        const delivery = await this.createDelivery(event, rule, action);
        await this.queueDelivery(delivery);
        await this.entitlements.incrementUsage(
          event.tenantId,
          'monthly_deliveries',
          1,
        );
        created += 1;
      }
    }

    return { created };
  }

  async diagnoseEventEvaluation(eventId: string) {
    const event = await this.events.findOne({ where: { id: eventId } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const rules = await this.rules.find({
      where: {
        tenantId: event.tenantId,
      },
      order: { priority: 'DESC', createdAt: 'ASC' },
    });

    const diagnostics = rules.map((rule) => {
      const actions = rule.actions as RuleAction[];
      const conditions = rule.conditions as RuleCondition[];
      const statusMatches = rule.status === RuleStatus.Enabled;
      const eventTypeMatches = rule.eventType === event.eventType;
      const sourceMatches =
        rule.sourceId === null || rule.sourceId === event.sourceId;
      const conditionsMatch = this.conditionsMatch(event, conditions);
      const actionDiagnostics = actions.map((action) => ({
        channelType: action.channelType,
        templateId: action.templateId ?? null,
        channelConnectionId: action.channelConnectionId ?? null,
        eligible: this.isEligible(event, action.channelType),
      }));
      const wouldCreate =
        statusMatches &&
        eventTypeMatches &&
        sourceMatches &&
        conditionsMatch &&
        actionDiagnostics.some((action) => action.eligible);

      return {
        id: rule.id,
        name: rule.name,
        status: rule.status,
        eventType: rule.eventType,
        sourceId: rule.sourceId,
        priority: rule.priority,
        statusMatches,
        eventTypeMatches,
        sourceMatches,
        conditionsMatch,
        actions: actionDiagnostics,
        wouldCreate,
      };
    });

    return {
      event: {
        id: event.id,
        tenantId: event.tenantId,
        sourceId: event.sourceId,
        eventType: event.eventType,
        purpose: event.purpose,
        eligibility: event.eligibility,
      },
      rulesChecked: diagnostics.length,
      matchingRules: diagnostics.filter((rule) => rule.wouldCreate).length,
      rules: diagnostics,
    };
  }

  findAll(params: {
    tenantId: string;
    sourceId?: string;
    channelType?: ChannelType;
    status?: DeliveryStatus;
    limit?: number;
    offset?: number;
  }) {
    return this.deliveries.find({
      where: {
        tenantId: params.tenantId,
        ...(params.sourceId ? { sourceId: params.sourceId } : {}),
        ...(params.channelType ? { channelType: params.channelType } : {}),
        ...(params.status ? { status: params.status } : {}),
      },
      relations: {
        attempts: true,
      },
      order: { createdAt: 'DESC' },
      take: Math.min(params.limit ?? 50, 100),
      skip: params.offset ?? 0,
    });
  }

  async findOne(id: string) {
    const delivery = await this.deliveries.findOne({
      where: { id },
      relations: {
        attempts: true,
        event: true,
        rule: true,
        template: true,
        channelConnection: true,
      },
    });

    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    return delivery;
  }

  async retry(id: string) {
    const delivery = await this.findOne(id);

    delivery.status = DeliveryStatus.Queued;
    delivery.failedAt = null;
    delivery.scheduledAt = new Date();
    const saved = await this.deliveries.save(delivery);
    await this.queueDelivery(saved);

    return saved;
  }

  async cancel(id: string) {
    const delivery = await this.findOne(id);

    delivery.status = DeliveryStatus.Cancelled;

    return this.deliveries.save(delivery);
  }

  async refreshSmsStatus(id: string, detailed = false) {
    const delivery = await this.deliveries.findOne({
      where: { id },
      relations: { channelConnection: true },
    });

    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    if (delivery.channelType !== ChannelType.Sms) {
      throw new NotFoundException('SMS delivery not found');
    }

    const providerMessageId = await this.providerMessageId(delivery);

    if (!providerMessageId) {
      throw new NotFoundException('SMS provider message id not found');
    }

    const attemptNumber = await this.attempts.count({
      where: { deliveryId: delivery.id },
    });
    const result = await this.ooredooRestSms.status(
      delivery.channelConnection!,
      providerMessageId,
      detailed,
    );
    const normalizedStatus = this.smsDeliveryStatus(result.providerStatus);

    await this.attempts.save(
      this.attempts.create({
        deliveryId: delivery.id,
        attemptNumber: attemptNumber + 1,
        status: result.ok
          ? DeliveryAttemptStatus.Succeeded
          : DeliveryAttemptStatus.Failed,
        providerMessageId,
        requestSnapshot: {
          statusCheck: true,
          detailed,
        },
        responseSnapshot: {
          status: result.status,
          statusText: result.statusText,
          providerStatus: result.providerStatus,
          response: result.rawResponse,
        },
      }),
    );

    if (normalizedStatus) {
      delivery.status = normalizedStatus;
      delivery.sentAt =
        normalizedStatus === DeliveryStatus.Sent
          ? (delivery.sentAt ?? new Date())
          : delivery.sentAt;
      delivery.failedAt =
        normalizedStatus === DeliveryStatus.Failed ? new Date() : delivery.failedAt;
    }

    delivery.metadata = {
      ...delivery.metadata,
      smsStatus: {
        providerMessageId,
        providerStatus: result.providerStatus,
        status: result.status,
        statusText: result.statusText,
        checkedAt: new Date().toISOString(),
        detailed,
      },
    };

    const saved = await this.deliveries.save(delivery);

    return {
      delivery: saved,
      providerMessageId,
      providerStatus: result.providerStatus,
      rawResponse: result.rawResponse,
    };
  }

  async listEmailTasks(sourceId: string, limit = 25) {
    return this.deliveries.find({
      where: {
        sourceId,
        channelType: ChannelType.Email,
        status: DeliveryStatus.Queued,
      },
      order: {
        createdAt: 'ASC',
      },
      take: Math.min(limit, 100),
    });
  }

  async listAdminEmailTasks(params: {
    tenantId?: string;
    sourceId?: string;
    status?: DeliveryStatus;
    limit?: number;
    offset?: number;
  }) {
    return this.deliveries.find({
      where: {
        ...(params.tenantId ? { tenantId: params.tenantId } : {}),
        ...(params.sourceId ? { sourceId: params.sourceId } : {}),
        channelType: ChannelType.Email,
        status: params.status ?? DeliveryStatus.Queued,
      },
      order: {
        createdAt: 'ASC',
      },
      take: Math.min(params.limit ?? 25, 100),
      skip: params.offset ?? 0,
    });
  }

  async markEmailTaskResult(
    deliveryId: string,
    sourceId: string,
    status: DeliveryStatus.Sent | DeliveryStatus.Failed,
    metadata: JsonObject,
  ) {
    const delivery = await this.deliveries.findOne({ where: { id: deliveryId } });

    if (
      !delivery ||
      delivery.sourceId !== sourceId ||
      delivery.channelType !== ChannelType.Email
    ) {
      return null;
    }

    return this.saveEmailTaskResult(delivery, status, metadata);
  }

  async markAdminEmailTaskResult(
    deliveryId: string,
    status: DeliveryStatus.Sent | DeliveryStatus.Failed,
    metadata: JsonObject,
  ) {
    const delivery = await this.deliveries.findOne({ where: { id: deliveryId } });

    if (!delivery || delivery.channelType !== ChannelType.Email) {
      return null;
    }

    return this.saveEmailTaskResult(delivery, status, metadata);
  }

  async listPushTasks(sourceId: string, limit = 25) {
    return this.deliveries.find({
      where: {
        sourceId,
        channelType: ChannelType.FirebasePush,
        status: DeliveryStatus.Queued,
      },
      order: {
        createdAt: 'ASC',
      },
      take: Math.min(limit, 100),
    });
  }

  async createManualPushTask(
    tenantId: string,
    sourceId: string,
    dto: CreateManualPushTaskDto,
  ) {
    await this.entitlements.assertFeature(tenantId, 'feature.manual_push');
    const currentUsage = await this.currentMonthlyDeliveryUsage(tenantId);
    await this.entitlements.assertLimit(
      tenantId,
      'limit.monthly_deliveries',
      currentUsage,
    );

    const channelConnection = await this.channelConnections.findOne({
      where: { id: dto.channelConnectionId },
    });

    if (
      !channelConnection ||
      channelConnection.tenantId !== tenantId ||
      channelConnection.type !== ChannelType.FirebasePush ||
      !channelConnection.enabled ||
      (channelConnection.sourceId && channelConnection.sourceId !== sourceId)
    ) {
      throw new BadRequestException('Firebase push channel connection is invalid');
    }

    const delivery = await this.deliveries.save(
      this.deliveries.create({
        tenantId,
        sourceId,
        eventId: null,
        ruleId: null,
        templateId: null,
        channelConnectionId: channelConnection.id,
        channelType: ChannelType.FirebasePush,
        purpose: dto.purpose ?? EventPurpose.Marketing,
        status: DeliveryStatus.Queued,
        recipient: dto.recipient ?? { audience: 'all' },
        renderedContent: {
          title: dto.title,
          body: dto.body,
          imageUrl: dto.imageUrl ?? null,
          payload: dto.payload ?? {},
        },
        metadata: {
          ...(dto.metadata ?? {}),
          manual: true,
        },
        scheduledAt: new Date(),
      }),
    );

    await this.entitlements.incrementUsage(tenantId, 'monthly_deliveries', 1);

    return delivery;
  }

  async sendPushTask(
    deliveryId: string,
    sourceId: string,
    tokens: string[],
    metadata: JsonObject,
  ) {
    const delivery = await this.deliveries.findOne({
      where: { id: deliveryId },
      relations: { channelConnection: true },
    });

    if (
      !delivery ||
      delivery.sourceId !== sourceId ||
      delivery.channelType !== ChannelType.FirebasePush
    ) {
      return null;
    }

    const attemptNumber = await this.attempts.count({
      where: { deliveryId: delivery.id },
    });

    delivery.status = DeliveryStatus.Processing;
    await this.deliveries.save(delivery);

    try {
      const response = await this.firebaseFcm.sendMulticast(
        delivery.channelConnection!,
        tokens,
        delivery.renderedContent,
      );
      const invalidTokens = response.responses
        .map((result, index) => ({ result, token: tokens[index] }))
        .filter(({ result }) => this.isInvalidTokenError(result.error?.code))
        .map(({ token }) => token);
      const failedTokens = response.responses
        .map((result, index) => ({ index, result, token: tokens[index] }))
        .filter(({ result }) => result.error)
        .map(({ index, token, result }) => ({
          index,
          tokenHash: this.shortTokenHash(token),
          errorCode: result.error?.code ?? null,
          errorMessage: result.error?.message ?? null,
        }));

      await this.attempts.save(
        this.attempts.create({
          deliveryId: delivery.id,
          attemptNumber: attemptNumber + 1,
          status:
            response.failureCount > 0 && response.successCount === 0
              ? DeliveryAttemptStatus.Failed
              : DeliveryAttemptStatus.Succeeded,
          requestSnapshot: {
            tokenCount: tokens.length,
            metadata,
          },
          responseSnapshot: {
            successCount: response.successCount,
            failureCount: response.failureCount,
            invalidTokenCount: invalidTokens.length,
            failedTokens,
          },
        }),
      );

      delivery.status =
        response.failureCount > 0 && response.successCount === 0
          ? DeliveryStatus.Failed
          : DeliveryStatus.Sent;
      delivery.sentAt = delivery.status === DeliveryStatus.Sent ? new Date() : null;
      delivery.failedAt =
        delivery.status === DeliveryStatus.Failed ? new Date() : null;
      delivery.metadata = {
        ...delivery.metadata,
        pushResult: {
          successCount: response.successCount,
          failureCount: response.failureCount,
          invalidTokenCount: invalidTokens.length,
          failedTokens,
          metadata,
        },
      };

      await this.deliveries.save(delivery);

      return {
        delivery,
        successCount: response.successCount,
        failureCount: response.failureCount,
        invalidTokens,
        failedTokens,
      };
    } catch (error) {
      await this.attempts.save(
        this.attempts.create({
          deliveryId: delivery.id,
          attemptNumber: attemptNumber + 1,
          status: DeliveryAttemptStatus.Failed,
          requestSnapshot: {
            tokenCount: tokens.length,
            metadata,
          },
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        }),
      );

      delivery.status = DeliveryStatus.Failed;
      delivery.failedAt = new Date();
      delivery.metadata = {
        ...delivery.metadata,
        pushResult: {
          error: error instanceof Error ? error.message : 'Unknown error',
          metadata,
        },
      };

      return this.deliveries.save(delivery);
    }
  }

  private saveEmailTaskResult(
    delivery: Delivery,
    status: DeliveryStatus.Sent | DeliveryStatus.Failed,
    metadata: JsonObject,
  ) {
    delivery.status = status;
    delivery.metadata = {
      ...delivery.metadata,
      emailResult: metadata,
    };

    if (status === DeliveryStatus.Sent) {
      delivery.sentAt = new Date();
    } else {
      delivery.failedAt = new Date();
    }

    return this.deliveries.save(delivery);
  }

  private async createDelivery(
    event: NormalizedEvent,
    rule: Rule,
    action: RuleAction,
  ) {
    const template = action.templateId
      ? await this.templates.findOne({ where: { id: action.templateId } })
      : await this.templates.findOne({
          where: {
            tenantId: event.tenantId,
            channelType: action.channelType,
            purpose: rule.purpose,
            active: true,
          },
          order: { createdAt: 'ASC' },
        });

    const channelConnection = action.channelConnectionId
      ? await this.channelConnections.findOne({
          where: { id: action.channelConnectionId },
        })
      : null;

    const delayMs = Math.max(rule.delaySeconds, 0) * 1000;
    const scheduledAt = delayMs ? new Date(Date.now() + delayMs) : new Date();

    return this.deliveries.save(
      this.deliveries.create({
        tenantId: event.tenantId,
        sourceId: event.sourceId,
        eventId: event.id,
        ruleId: rule.id,
        templateId: template?.id ?? null,
        channelConnectionId: channelConnection?.id ?? null,
        channelType: action.channelType,
        purpose: rule.purpose,
        status: DeliveryStatus.Queued,
        recipient: event.recipient,
        renderedContent: template ? this.renderTemplate(template, event) : {},
        metadata: { action },
        scheduledAt,
      }),
    );
  }

  private async queueDelivery(delivery: Delivery) {
    const delay = delivery.scheduledAt
      ? Math.max(delivery.scheduledAt.getTime() - Date.now(), 0)
      : 0;

    if (delivery.channelType === ChannelType.Webhook) {
      await this.webhookQueue.add(
        'send',
        { deliveryId: delivery.id },
        { delay, jobId: `webhook-${delivery.id}` },
      );
    }

    if (delivery.channelType === ChannelType.Sms) {
      await this.smsQueue.add(
        'send',
        { deliveryId: delivery.id },
        { delay, jobId: `sms-${delivery.id}` },
      );
    }

    if (delivery.channelType === ChannelType.Email) {
      await this.emailTasksQueue.add(
        'ready',
        { deliveryId: delivery.id },
        { delay, jobId: `email-${delivery.id}` },
      );
    }
  }

  private conditionsMatch(event: NormalizedEvent, conditions: RuleCondition[]) {
    return conditions.every((condition) => {
      const actual = this.readPath(event, condition.field);

      switch (condition.operator) {
        case RuleConditionOperator.Equals:
          return actual === condition.value;
        case RuleConditionOperator.NotEquals:
          return actual !== condition.value;
        case RuleConditionOperator.Exists:
          return actual !== undefined && actual !== null;
        case RuleConditionOperator.NotExists:
          return actual === undefined || actual === null;
        case RuleConditionOperator.GreaterThan:
          return Number(actual) > Number(condition.value);
        case RuleConditionOperator.GreaterThanOrEqual:
          return Number(actual) >= Number(condition.value);
        case RuleConditionOperator.LessThan:
          return Number(actual) < Number(condition.value);
        case RuleConditionOperator.LessThanOrEqual:
          return Number(actual) <= Number(condition.value);
        case RuleConditionOperator.Contains:
          return String(actual ?? '').includes(String(condition.value ?? ''));
        case RuleConditionOperator.In:
          return (
            actual !== undefined &&
            Array.isArray(condition.value) &&
            condition.value.includes(actual)
          );
        case RuleConditionOperator.NotIn:
          return (
            actual !== undefined &&
            Array.isArray(condition.value) &&
            !condition.value.includes(actual)
          );
      }
    });
  }

  private isEligible(event: NormalizedEvent, channelType: ChannelType) {
    const eligibility = event.eligibility.find((entry) => {
      return (
        entry.channel === channelType &&
        entry.purpose === event.purpose
      );
    });

    return !eligibility || eligibility.status !== EligibilityStatus.Denied;
  }

  private renderTemplate(template: Template, event: NormalizedEvent): JsonObject {
    return {
      subject: this.renderString(template.subject, event),
      htmlBody: this.renderString(template.htmlBody, event),
      textBody: this.renderString(template.textBody, event),
      title: this.renderString(template.title, event),
      body: this.renderString(template.body, event),
      payload: this.renderObject(template.payload, event),
    };
  }

  private renderObject(payload: JsonObject, event: NormalizedEvent): JsonObject {
    const rendered = this.renderString(JSON.stringify(payload), event) ?? '{}';

    try {
      return JSON.parse(rendered) as JsonObject;
    } catch {
      return {};
    }
  }

  private renderString(value: string | null, event: NormalizedEvent) {
    if (value === null) {
      return null;
    }

    return value.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, path: string) => {
      const resolved = this.readPath(event, path);
      return resolved === undefined || resolved === null ? '' : String(resolved);
    });
  }

  private readPath(source: unknown, path: string): JsonValue | undefined {
    return path.split('.').reduce<unknown>((current, segment) => {
      if (typeof current !== 'object' || current === null) {
        return undefined;
      }

      return (current as Record<string, unknown>)[segment];
    }, source) as JsonValue | undefined;
  }

  private featureKey(type: ChannelType) {
    if (type === ChannelType.FirebasePush) {
      return 'feature.manual_push';
    }

    if (type === ChannelType.Webhook) {
      return 'feature.webhook_notifications';
    }

    if (type === ChannelType.Sms) {
      return 'feature.sms_notifications';
    }

    return 'feature.email_notifications';
  }

  private isInvalidTokenError(code: string | undefined) {
    return (
      code === 'messaging/registration-token-not-registered' ||
      code === 'messaging/invalid-registration-token'
    );
  }

  private shortTokenHash(token: string) {
    return createHash('sha256').update(token).digest('hex').slice(0, 16);
  }

  private async currentMonthlyDeliveryUsage(tenantId: string) {
    const access = await this.entitlements.getAccess(tenantId);
    return Number(access.usage.monthly_deliveries ?? 0);
  }

  private async providerMessageId(delivery: Delivery) {
    const metadataId = delivery.metadata.smsResult;

    if (
      metadataId &&
      typeof metadataId === 'object' &&
      !Array.isArray(metadataId) &&
      typeof metadataId.providerMessageId === 'string'
    ) {
      return metadataId.providerMessageId;
    }

    const attempt = await this.attempts.findOne({
      where: {
        deliveryId: delivery.id,
        providerMessageId: Not(IsNull()),
      },
      order: { createdAt: 'DESC' },
    });

    return attempt?.providerMessageId ?? null;
  }

  private smsDeliveryStatus(providerStatus: string | null) {
    if (!providerStatus) {
      return null;
    }

    if (/not delivered|failed|failure|rejected|blacklisted|undelivered/i.test(providerStatus)) {
      return DeliveryStatus.Failed;
    }

    if (/delivered|sent|success|ok/i.test(providerStatus)) {
      return DeliveryStatus.Sent;
    }

    if (/buffered|queued|pending|submitted|processing/i.test(providerStatus)) {
      return DeliveryStatus.Processing;
    }

    return null;
  }
}
