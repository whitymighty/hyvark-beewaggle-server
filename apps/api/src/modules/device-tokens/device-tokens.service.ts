import { GoneException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SourceAuthService } from '../integrations/source-auth.service';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';
import { DeviceToken } from './entities/device-token.entity';

@Injectable()
export class DeviceTokensService {
  constructor(
    private readonly sourceAuth: SourceAuthService,
    @InjectRepository(DeviceToken)
    private readonly deviceTokens: Repository<DeviceToken>,
  ) {}

  async register(rawToken: string | undefined, dto: RegisterDeviceTokenDto) {
    await this.sourceAuth.authenticate(rawToken);
    void dto;

    throw new GoneException(
      'Device tokens are stored by the plugin and submitted only when sending push tasks',
    );
  }

  findAll(params: {
    tenantId: string;
    sourceId?: string;
    externalContactId?: string;
    enabled?: boolean;
    platform?: string;
  }) {
    return this.deviceTokens.find({
      where: {
        tenantId: params.tenantId,
        ...(params.sourceId ? { sourceId: params.sourceId } : {}),
        ...(params.externalContactId
          ? { externalContactId: params.externalContactId }
          : {}),
        ...(params.enabled !== undefined ? { enabled: params.enabled } : {}),
        ...(params.platform ? { platform: params.platform } : {}),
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

  async findOne(id: string) {
    const token = await this.deviceTokens.findOne({
      where: { id },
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

    if (!token) {
      throw new NotFoundException('Device token not found');
    }

    return token;
  }

  async revoke(id: string) {
    const token = await this.deviceTokens.findOne({ where: { id } });

    if (!token) {
      throw new NotFoundException('Device token not found');
    }

    token.enabled = false;
    token.revokedAt = new Date();
    await this.deviceTokens.save(token);

    return this.findOne(id);
  }

  async remove(id: string) {
    const token = await this.deviceTokens.findOne({ where: { id } });

    if (!token) {
      throw new NotFoundException('Device token not found');
    }

    await this.deviceTokens.remove(token);

    return { id, deleted: true };
  }
}
