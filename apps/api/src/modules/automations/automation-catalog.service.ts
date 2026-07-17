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

export interface AutomationEventDefinition {
  eventType: string;
  audiences: string[];
  channels: ChannelType[];
  purposes: EventPurpose[];
  templateCount: number;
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

  listEventDefinitions(): AutomationEventDefinition[] {
    const definitions = new Map<
      string,
      {
        eventType: string;
        audiences: Set<string>;
        channels: Set<ChannelType>;
        purposes: Set<EventPurpose>;
        templateCount: number;
      }
    >();

    for (const template of this.loadTemplates()) {
      const definition =
        definitions.get(template.eventType) ??
        {
          eventType: template.eventType,
          audiences: new Set<string>(),
          channels: new Set<ChannelType>(),
          purposes: new Set<EventPurpose>(),
          templateCount: 0,
        };

      definition.audiences.add(template.audience);
      definition.channels.add(template.channelType);
      definition.purposes.add(template.purpose);
      definition.templateCount += 1;
      definitions.set(template.eventType, definition);
    }

    return [...definitions.values()]
      .map((definition) => ({
        eventType: definition.eventType,
        audiences: [...definition.audiences].sort(),
        channels: [...definition.channels].sort(),
        purposes: [...definition.purposes].sort(),
        templateCount: definition.templateCount,
      }))
      .sort((a, b) => a.eventType.localeCompare(b.eventType));
  }
}
