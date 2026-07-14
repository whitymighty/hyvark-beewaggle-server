import { Injectable } from '@nestjs/common';

import { EncryptionService } from '../../common/crypto/encryption.service';
import { JsonObject } from '../../common/types/json-object.type';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';

interface OoredooRestCredentials {
  customerId: string;
  username: string;
  password: string;
}

interface OoredooRestSettings {
  baseUrl?: string;
  endpointPath?: string;
  usernameSeparator?: 'space' | 'tilde';
  originator?: string;
  messageType?: string;
  defDate?: string;
  blink?: boolean;
  flash?: boolean;
  private?: boolean;
}

export interface SmsSendInput {
  to: string;
  body: string;
  metadata?: JsonObject;
}

export interface SmsSendResult {
  ok: boolean;
  status: number;
  statusText: string;
  providerMessageId: string | null;
  rawResponse: JsonObject;
}

export interface SmsStatusResult {
  ok: boolean;
  status: number;
  statusText: string;
  providerMessageId: string;
  providerStatus: string | null;
  rawResponse: JsonObject;
}

@Injectable()
export class OoredooRestSmsService {
  constructor(private readonly encryption: EncryptionService) {}

  async send(
    connection: ChannelConnection,
    input: SmsSendInput,
  ): Promise<SmsSendResult> {
    if (!connection.encryptedCredentials) {
      throw new Error('Ooredoo credentials are not configured');
    }

    const credentials = this.encryption.decryptJson<OoredooRestCredentials>(
      connection.encryptedCredentials,
    );
    const settings = connection.settings as OoredooRestSettings;
    const response = await fetch(this.url(settings), {
      method: 'POST',
      headers: {
        authorization: this.authorization(credentials, settings),
        'content-type': 'application/json',
      },
      body: JSON.stringify(this.body(credentials, settings, input)),
    });
    const parsed = await this.parseResponse(response);

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      providerMessageId: this.providerMessageId(parsed),
      rawResponse: parsed,
    };
  }

  async status(
    connection: ChannelConnection,
    providerMessageId: string,
    detailed = false,
  ): Promise<SmsStatusResult> {
    if (!connection.encryptedCredentials) {
      throw new Error('Ooredoo credentials are not configured');
    }

    const credentials = this.encryption.decryptJson<OoredooRestCredentials>(
      connection.encryptedCredentials,
    );
    const settings = connection.settings as OoredooRestSettings;
    const response = await fetch(this.statusUrl(settings, providerMessageId, detailed), {
      method: 'GET',
      headers: {
        authorization: this.authorization(credentials, settings),
      },
    });
    const parsed = await this.parseResponse(response);

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      providerMessageId,
      providerStatus: this.providerStatus(parsed),
      rawResponse: parsed,
    };
  }

  private url(settings: OoredooRestSettings) {
    const baseUrl =
      settings.baseUrl?.replace(/\/+$/, '') ??
      'https://messaging.ooredoo.qa';
    const path = settings.endpointPath ?? '/bms/api/v1/sms';

    return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  }

  private statusUrl(
    settings: OoredooRestSettings,
    providerMessageId: string,
    detailed: boolean,
  ) {
    const baseUrl =
      settings.baseUrl?.replace(/\/+$/, '') ??
      'https://messaging.ooredoo.qa';
    const endpointPath = settings.endpointPath ?? '/bms/api/v1/sms';
    const path = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
    const suffix = detailed ? '/detailed' : '';

    return `${baseUrl}${path}/${encodeURIComponent(providerMessageId)}${suffix}`;
  }

  private authorization(
    credentials: OoredooRestCredentials,
    settings: OoredooRestSettings,
  ) {
    const separator = settings.usernameSeparator === 'space' ? ' ' : '~';
    const username = `${credentials.customerId}${separator}${credentials.username}`;
    const token = Buffer.from(`${username}:${credentials.password}`).toString(
      'base64',
    );

    return `Basic ${token}`;
  }

  private body(
    _credentials: OoredooRestCredentials,
    settings: OoredooRestSettings,
    input: SmsSendInput,
  ) {
    return {
      originator: settings.originator,
      smsText: input.body,
      recipientPhone: input.to,
      messageType: settings.messageType ?? this.messageType(input.body),
      defDate: settings.defDate ?? '',
      blink: settings.blink ?? false,
      flash: settings.flash ?? false,
      private: settings.private ?? false,
      metadata: input.metadata ?? {},
    };
  }

  private messageType(body: string) {
    return [...body].some((character) => character.charCodeAt(0) > 255)
      ? 'ArabicWithLatinNumbers'
      : 'Latin';
  }

  private async parseResponse(response: Response): Promise<JsonObject> {
    const contentType = response.headers.get('content-type') ?? '';
    const text = await response.text();

    if (contentType.includes('application/json')) {
      return JSON.parse(text) as JsonObject;
    }

    return {
      raw: text,
    };
  }

  private providerMessageId(response: JsonObject) {
    for (const key of ['id', 'guid', 'accountLogGuid', 'accountLogGuidId']) {
      const value = response[key];

      if (typeof value === 'string' && value) {
        return value;
      }
    }

    const raw = response.raw;

    if (typeof raw !== 'string') {
      return null;
    }

    return (
      raw.match(
        /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i,
      )?.[0] ?? null
    );
  }

  private providerStatus(response: JsonObject) {
    for (const key of [
      'status',
      'deliveryStatus',
      'messageStatus',
      'state',
      'result',
      'Result',
    ]) {
      const value = response[key];

      if (typeof value === 'string' && value) {
        return value;
      }
    }

    const raw = response.raw;

    if (typeof raw !== 'string') {
      return null;
    }

    if (/not delivered|failed|failure|rejected|blacklisted/i.test(raw)) {
      return 'failed';
    }

    if (/delivered|success|ok/i.test(raw)) {
      return 'delivered';
    }

    if (/buffered|queued|pending|submitted/i.test(raw)) {
      return 'pending';
    }

    return null;
  }
}
