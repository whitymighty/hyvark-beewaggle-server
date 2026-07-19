import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ChannelType } from '../../common/enums/channel.enum';
import { JsonObject } from '../../common/types/json-object.type';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { Template } from './entities/template.entity';

@Injectable()
export class TemplatesService {
  constructor(
    private readonly config: ConfigService,
    private readonly entitlements: EntitlementsService,
    @InjectRepository(Template)
    private readonly templates: Repository<Template>,
  ) {}

  async create(dto: CreateTemplateDto) {
    const existingTemplates = await this.templates.count({
      where: { tenantId: dto.tenantId },
    });
    await this.entitlements.assertLimit(
      dto.tenantId,
      'limit.templates',
      existingTemplates,
    );

    return this.templates.save(
      this.templates.create({
        ...dto,
        ruleId: dto.ruleId ?? null,
        locale: dto.locale ?? 'default',
        subject: dto.subject ?? null,
        htmlBody: dto.htmlBody ?? null,
        textBody: dto.textBody ?? null,
        title: dto.title ?? null,
        body: dto.body ?? null,
        payload: dto.payload ?? {},
        metadata: dto.metadata ?? {},
        active: dto.active ?? true,
      }),
    );
  }

  findAll(tenantId: string) {
    return this.templates.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async findPluginTemplates(tenantId: string) {
    const templates = await this.findAll(tenantId);

    if (this.isUnrestricted()) {
      return templates;
    }

    const access = await this.entitlements.getAccess(tenantId);

    return templates.filter((template) => {
      return this.requiredFeatures(template).every((featureKey) => {
        return (
          access.overrides[featureKey] === true ||
          access.features[featureKey] === true
        );
      });
    });
  }

  async update(id: string, dto: UpdateTemplateDto) {
    const template = await this.findOne(id);

    return this.templates.save({
      ...template,
      ...dto,
    });
  }

  async findOne(id: string) {
    const template = await this.templates.findOne({ where: { id } });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return template;
  }

  async findPluginTemplate(tenantId: string, id: string) {
    const template = await this.findOne(id);

    if (template.tenantId !== tenantId) {
      throw new NotFoundException('Template not found');
    }

    if (!this.isUnrestricted()) {
      const access = await this.entitlements.getAccess(tenantId);
      const allowed = this.requiredFeatures(template).every((featureKey) => {
        return (
          access.overrides[featureKey] === true ||
          access.features[featureKey] === true
        );
      });

      if (!allowed) {
        throw new ForbiddenException('Template is not available');
      }
    }

    return template;
  }

  async updatePluginTemplate(
    tenantId: string,
    id: string,
    dto: UpdateTemplateDto,
  ) {
    const template = await this.findPluginTemplate(tenantId, id);

    return this.templates.save({
      ...template,
      name: dto.name ?? template.name,
      locale: dto.locale ?? template.locale,
      subject: dto.subject ?? template.subject,
      htmlBody: dto.htmlBody ?? template.htmlBody,
      textBody: dto.textBody ?? template.textBody,
      title: dto.title ?? template.title,
      body: dto.body ?? template.body,
      payload: dto.payload ?? template.payload,
      active: dto.active ?? template.active,
      metadata: {
        ...template.metadata,
        isCustomized: true,
        customizedAt: new Date().toISOString(),
        customizedBy: 'plugin',
      },
    });
  }

  async deactivate(id: string) {
    const template = await this.findOne(id);

    return this.templates.save({
      ...template,
      active: false,
    });
  }

  private requiredFeatures(template: Template) {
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

  private automationFeature(template: Template) {
    const metadata = template.metadata as JsonObject;
    const key = [
      template.key,
      metadata.presetKey,
      metadata.eventType,
      template.name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (key.includes('registration')) {
      return 'registration_notifications';
    }

    if (
      key.includes('order.confirmed') ||
      key.includes('order_confirmation') ||
      key.includes('order_placed') ||
      key.includes('placed.successfully')
    ) {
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
      key.includes('tracking') ||
      key.includes('delivery')
    ) {
      return 'shipping_notifications';
    }

    if (key.includes('low_stock') || key.includes('low.stock')) {
      return 'low_stock_notifications';
    }

    if (key.includes('out_of_stock') || key.includes('out.of.stock')) {
      return 'out_of_stock_notifications';
    }

    if (key.includes('back_in_stock') || key.includes('back.in.stock')) {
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

  private isUnrestricted() {
    return this.config.get<string>('app.capabilityMode') === 'unrestricted';
  }
}
