import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  ChannelProvider,
  ChannelType,
} from '../../common/enums/channel.enum';
import { JsonObject } from '../../common/types/json-object.type';
import { EncryptionService } from '../../common/crypto/encryption.service';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { OoredooRestSmsService } from '../deliveries/ooredoo-rest-sms.service';
import { CreateChannelConnectionDto } from './dto/create-channel-connection.dto';
import { UpdateChannelConnectionDto } from './dto/update-channel-connection.dto';
import { VerifyChannelConnectionDto } from './dto/verify-channel-connection.dto';
import { ChannelConnection } from './entities/channel-connection.entity';

@Injectable()
export class ChannelsService {
  constructor(
    private readonly encryption: EncryptionService,
    private readonly entitlements: EntitlementsService,
    private readonly ooredooRestSms: OoredooRestSmsService,
    @InjectRepository(ChannelConnection)
    private readonly channelConnections: Repository<ChannelConnection>,
  ) {}

  async create(dto: CreateChannelConnectionDto) {
    this.validateProvider(dto.type, dto.provider);
    await this.entitlements.assertFeature(
      dto.tenantId,
      this.featureKey(dto.type),
    );

    return this.channelConnections.save(
      this.channelConnections.create({
        tenantId: dto.tenantId,
        sourceId: dto.sourceId ?? null,
        type: dto.type,
        provider: dto.provider,
        name: dto.name,
        enabled: dto.enabled ?? true,
        encryptedCredentials: this.hasCredentials(dto.credentials)
          ? this.encryption.encryptJson(dto.credentials)
          : null,
        settings: dto.settings ?? {},
        metadata: dto.metadata ?? {},
      }),
    );
  }

  findAll(tenantId: string, sourceId?: string) {
    return this.channelConnections.find({
      where: {
        tenantId,
        ...(sourceId ? { sourceId } : {}),
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const connection = await this.channelConnections.findOne({ where: { id } });

    if (!connection) {
      throw new NotFoundException('Channel connection not found');
    }

    return this.withoutCredentials(connection);
  }

  async update(id: string, dto: UpdateChannelConnectionDto) {
    const connection = await this.channelConnections.findOne({ where: { id } });

    if (!connection) {
      throw new NotFoundException('Channel connection not found');
    }

    const type = dto.type ?? connection.type;
    const provider = dto.provider ?? connection.provider;
    this.validateProvider(type, provider);

    const saved = await this.channelConnections.save({
      ...connection,
      sourceId: dto.sourceId ?? connection.sourceId,
      type,
      provider,
      name: dto.name ?? connection.name,
      enabled: dto.enabled ?? connection.enabled,
      encryptedCredentials: this.hasCredentials(dto.credentials)
        ? this.encryption.encryptJson(dto.credentials)
        : connection.encryptedCredentials,
      settings: dto.settings ?? connection.settings,
      metadata: dto.metadata ?? connection.metadata,
    });

    return this.withoutCredentials(saved);
  }

  async enable(id: string) {
    const connection = await this.channelConnections.findOne({ where: { id } });

    if (!connection) {
      throw new NotFoundException('Channel connection not found');
    }

    return this.withoutCredentials(
      await this.channelConnections.save({ ...connection, enabled: true }),
    );
  }

  async disable(id: string) {
    const connection = await this.channelConnections.findOne({ where: { id } });

    if (!connection) {
      throw new NotFoundException('Channel connection not found');
    }

    return this.withoutCredentials(
      await this.channelConnections.save({ ...connection, enabled: false }),
    );
  }

  async remove(id: string) {
    const connection = await this.channelConnections.findOne({ where: { id } });

    if (!connection) {
      throw new NotFoundException('Channel connection not found');
    }

    await this.channelConnections.remove(connection);

    return { id, deleted: true };
  }

  async verify(id: string, dto: VerifyChannelConnectionDto) {
    const connection = await this.channelConnections.findOne({ where: { id } });

    if (!connection) {
      throw new NotFoundException('Channel connection not found');
    }

    const diagnostics = this.diagnostics(connection);

    if (
      connection.type !== ChannelType.Sms ||
      connection.provider !== ChannelProvider.OoredooRest
    ) {
      return {
        channelConnectionId: id,
        verified: false,
        diagnostics,
        message: 'Provider verification is not implemented for this channel',
      };
    }

    if (!dto.to) {
      throw new BadRequestException('Test recipient phone number is required');
    }

    const result = await this.ooredooRestSms.send(connection, {
      to: dto.to,
      body: dto.text ?? 'BeeWaggle SMS verification test',
      metadata: {
        verification: true,
        channelConnectionId: id,
      },
    });

    return {
      channelConnectionId: id,
      verified: result.ok,
      diagnostics,
      providerResponse: {
        ok: result.ok,
        status: result.status,
        statusText: result.statusText,
        providerMessageId: result.providerMessageId,
        response: result.rawResponse,
      },
    };
  }

  private validateProvider(type: ChannelType, provider: ChannelProvider) {
    const valid =
      (type === ChannelType.FirebasePush &&
        provider === ChannelProvider.FirebaseFcm) ||
      (type === ChannelType.Sms && provider === ChannelProvider.OoredooRest) ||
      (type === ChannelType.Email &&
        provider === ChannelProvider.MerchantEmail) ||
      (type === ChannelType.Webhook && provider === ChannelProvider.Webhook);

    if (!valid) {
      throw new BadRequestException('Channel provider does not match type');
    }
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

  private hasCredentials(credentials: JsonObject | undefined) {
    return Boolean(credentials && Object.keys(credentials).length > 0);
  }

  private withoutCredentials(connection: ChannelConnection) {
    return {
      ...connection,
      encryptedCredentials: undefined,
      hasCredentials: Boolean(connection.encryptedCredentials),
    };
  }

  private diagnostics(connection: ChannelConnection) {
    const settings = connection.settings ?? {};
    const credentials = connection.encryptedCredentials
      ? this.encryption.decryptJson<JsonObject>(connection.encryptedCredentials)
      : {};

    return {
      type: connection.type,
      provider: connection.provider,
      enabled: connection.enabled,
      hasCredentials: Boolean(connection.encryptedCredentials),
      credentials: {
        customerIdPresent: typeof credentials.customerId === 'string' && credentials.customerId.length > 0,
        usernamePresent: typeof credentials.username === 'string' && credentials.username.length > 0,
        passwordPresent: typeof credentials.password === 'string' && credentials.password.length > 0,
      },
      settings: {
        originatorPresent: typeof settings.originator === 'string' && settings.originator.length > 0,
        usernameSeparator: settings.usernameSeparator ?? 'tilde',
        messageType: settings.messageType ?? null,
      },
    };
  }
}
