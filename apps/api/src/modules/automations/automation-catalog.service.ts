import { readFileSync } from 'fs';
import { join } from 'path';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ChannelType } from '../../common/enums/channel.enum';
import { EventPurpose } from '../../common/enums/event.enum';
import { JsonObject } from '../../common/types/json-object.type';

export interface AutomationCatalogTemplate {
  key: string;
  name: string;
  presetKey: string;
  eventType: string;
  channelType: ChannelType;
  audience: string;
  locale: string;
  purpose: EventPurpose;
  subject?: string;
  htmlBody?: string;
  textBody?: string;
  title?: string;
  body?: string;
  payload?: JsonObject;
  metadata?: JsonObject;
}

@Injectable()
export class AutomationCatalogService {
  private cachedCatalog: AutomationCatalogTemplate[] | null = null;

  constructor(private readonly config: ConfigService) {}

  getCatalogName() {
    return this.config.get<string>('app.templateCatalog') ?? 'commercial';
  }

  loadTemplates() {
    if (this.cachedCatalog) {
      return this.cachedCatalog;
    }

    const catalog = this.getCatalogName();
    const fileName =
      catalog === 'tendeal'
        ? 'tendeal_notification_templates.json'
        : 'tendeal_notification_templates.json';
    const filePath = join(process.cwd(), 'assets', fileName);

    this.cachedCatalog = JSON.parse(
      readFileSync(filePath, 'utf8'),
    ) as AutomationCatalogTemplate[];

    return this.cachedCatalog;
  }
}
