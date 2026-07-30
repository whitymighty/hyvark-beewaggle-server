import { createHash, randomBytes, randomInt, timingSafeEqual } from 'crypto';

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

import {
  ChannelProvider,
  ChannelType,
} from '../../common/enums/channel.enum';
import { JsonObject } from '../../common/types/json-object.type';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';
import { OoredooRestSmsService } from '../deliveries/ooredoo-rest-sms.service';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { AuthenticatedSource } from '../integrations/source-auth.service';
import { ConfirmPhoneVerificationDto } from './dto/confirm-phone-verification.dto';
import { StartPhoneVerificationDto } from './dto/start-phone-verification.dto';
import {
  PhoneVerification,
  PhoneVerificationPurpose,
  PhoneVerificationStatus,
} from './entities/phone-verification.entity';

const CODE_LENGTH = 6;
const EXPIRES_IN_MINUTES = 10;
const MAX_ATTEMPTS = 5;

@Injectable()
export class PhoneVerificationsService {
  constructor(
    private readonly entitlements: EntitlementsService,
    private readonly ooredooRestSms: OoredooRestSmsService,
    @InjectRepository(ChannelConnection)
    private readonly channelConnections: Repository<ChannelConnection>,
    @InjectRepository(PhoneVerification)
    private readonly phoneVerifications: Repository<PhoneVerification>,
  ) {}

  async start(auth: AuthenticatedSource, dto: StartPhoneVerificationDto) {
    const purpose = dto.purpose ?? PhoneVerificationPurpose.PhoneVerification;

    await this.entitlements.assertFeature(
      auth.tenantId,
      this.featureKey(purpose),
    );

    const channelConnection = await this.smsChannelConnection(auth, dto);
    const code = this.generateCode();
    const codeSalt = randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + EXPIRES_IN_MINUTES * 60 * 1000);
    const verification = await this.phoneVerifications.save(
      this.phoneVerifications.create({
        tenantId: auth.tenantId,
        sourceId: auth.sourceId,
        channelConnectionId: channelConnection.id,
        phone: dto.phone,
        purpose,
        externalContactId: dto.externalContactId ?? null,
        codeHash: this.hashCode(code, codeSalt),
        codeSalt,
        status: PhoneVerificationStatus.Pending,
        attemptCount: 0,
        maxAttempts: MAX_ATTEMPTS,
        expiresAt,
        sentAt: null,
        verifiedAt: null,
        failedAt: null,
        metadata: {
          ...(dto.metadata ?? {}),
          purpose,
          provider: channelConnection.provider,
          channelConnectionId: channelConnection.id,
        },
      }),
    );
    const result = await this.ooredooRestSms.send(channelConnection, {
      to: dto.phone,
      body: this.message(dto.messageTemplate, code, purpose),
      metadata: {
        phoneVerificationId: verification.id,
        purpose,
        externalContactId: dto.externalContactId ?? null,
      },
    });

    verification.sentAt = result.ok ? new Date() : null;
    verification.status = result.ok
      ? PhoneVerificationStatus.Pending
      : PhoneVerificationStatus.Failed;
    verification.failedAt = result.ok ? null : new Date();
    verification.metadata = {
      ...verification.metadata,
      smsResult: {
        status: result.status,
        statusText: result.statusText,
        providerMessageId: result.providerMessageId,
        response: result.rawResponse,
      },
    };

    const saved = await this.phoneVerifications.save(verification);

    if (!result.ok) {
      throw new BadRequestException({
        message: 'Phone verification SMS failed',
        providerResponse: verification.metadata.smsResult,
      });
    }

    return this.publicVerification(saved);
  }

  async confirm(auth: AuthenticatedSource, dto: ConfirmPhoneVerificationDto) {
    const verification = await this.phoneVerifications.findOne({
      where: {
        id: dto.verificationId,
        tenantId: auth.tenantId,
        sourceId: auth.sourceId,
      },
    });

    if (!verification) {
      throw new NotFoundException('Phone verification not found');
    }

    if (verification.status === PhoneVerificationStatus.Verified) {
      return this.publicVerification(verification);
    }

    if (
      verification.status !== PhoneVerificationStatus.Pending ||
      verification.expiresAt.getTime() <= Date.now()
    ) {
      verification.status = PhoneVerificationStatus.Expired;
      verification.failedAt = verification.failedAt ?? new Date();
      await this.phoneVerifications.save(verification);

      throw new BadRequestException('Phone verification expired');
    }

    if (verification.attemptCount >= verification.maxAttempts) {
      verification.status = PhoneVerificationStatus.Failed;
      verification.failedAt = verification.failedAt ?? new Date();
      await this.phoneVerifications.save(verification);

      throw new BadRequestException('Phone verification attempt limit reached');
    }

    verification.attemptCount += 1;

    if (!this.codeMatches(dto.code, verification)) {
      if (verification.attemptCount >= verification.maxAttempts) {
        verification.status = PhoneVerificationStatus.Failed;
        verification.failedAt = new Date();
      }

      await this.phoneVerifications.save(verification);
      throw new BadRequestException('Invalid verification code');
    }

    verification.status = PhoneVerificationStatus.Verified;
    verification.verifiedAt = new Date();
    verification.metadata = {
      ...verification.metadata,
      verifiedExternalContactId: verification.externalContactId,
    };

    return this.publicVerification(
      await this.phoneVerifications.save(verification),
    );
  }

  async status(auth: AuthenticatedSource, id: string) {
    const verification = await this.phoneVerifications.findOne({
      where: {
        id,
        tenantId: auth.tenantId,
        sourceId: auth.sourceId,
      },
    });

    if (!verification) {
      throw new NotFoundException('Phone verification not found');
    }

    if (
      verification.status === PhoneVerificationStatus.Pending &&
      verification.expiresAt.getTime() <= Date.now()
    ) {
      verification.status = PhoneVerificationStatus.Expired;
      verification.failedAt = verification.failedAt ?? new Date();

      return this.publicVerification(
        await this.phoneVerifications.save(verification),
      );
    }

    return this.publicVerification(verification);
  }

  private async smsChannelConnection(
    auth: AuthenticatedSource,
    dto: StartPhoneVerificationDto,
  ) {
    const where = dto.channelConnectionId
      ? {
          id: dto.channelConnectionId,
          tenantId: auth.tenantId,
          type: ChannelType.Sms,
          enabled: true,
        }
      : [
          {
            tenantId: auth.tenantId,
            sourceId: auth.sourceId,
            type: ChannelType.Sms,
            enabled: true,
          },
          {
            tenantId: auth.tenantId,
            sourceId: IsNull(),
            type: ChannelType.Sms,
            enabled: true,
          },
        ];
    const channelConnection = await this.channelConnections.findOne({
      where,
      order: { createdAt: 'ASC' },
    });

    if (!channelConnection) {
      throw new NotFoundException('SMS channel connection not found');
    }

    if (channelConnection.provider !== ChannelProvider.OoredooRest) {
      throw new BadRequestException('SMS provider is not supported');
    }

    return channelConnection;
  }

  private generateCode() {
    return String(randomInt(0, 10 ** CODE_LENGTH)).padStart(CODE_LENGTH, '0');
  }

  private hashCode(code: string, salt: string) {
    return createHash('sha256').update(`${salt}:${code}`).digest('hex');
  }

  private codeMatches(code: string, verification: PhoneVerification) {
    const expected = Buffer.from(verification.codeHash, 'hex');
    const actual = Buffer.from(
      this.hashCode(code, verification.codeSalt),
      'hex',
    );

    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }

  private message(
    template: string | undefined,
    code: string,
    purpose: PhoneVerificationPurpose,
  ) {
    const fallback =
      purpose === PhoneVerificationPurpose.LoginTwoFactor
        ? 'Your login code is {{code}}'
        : 'Your verification code is {{code}}';

    return (template ?? fallback).replace(
      /\{\{\s*code\s*\}\}/g,
      code,
    );
  }

  private publicVerification(verification: PhoneVerification): JsonObject {
    return {
      id: verification.id,
      tenantId: verification.tenantId,
      sourceId: verification.sourceId,
      phone: verification.phone,
      purpose: verification.purpose,
      externalContactId: verification.externalContactId,
      status: verification.status,
      attemptCount: verification.attemptCount,
      maxAttempts: verification.maxAttempts,
      expiresAt: verification.expiresAt.toISOString(),
      sentAt: verification.sentAt?.toISOString() ?? null,
      verifiedAt: verification.verifiedAt?.toISOString() ?? null,
      createdAt: verification.createdAt.toISOString(),
      updatedAt: verification.updatedAt.toISOString(),
    };
  }

  private featureKey(purpose: PhoneVerificationPurpose) {
    return purpose === PhoneVerificationPurpose.LoginTwoFactor
      ? 'feature.two_factor_auth'
      : 'feature.phone_verification';
  }
}
