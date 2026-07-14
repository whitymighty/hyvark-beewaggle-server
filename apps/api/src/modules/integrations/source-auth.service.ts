import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { hashToken } from '../../common/crypto/hash-token';
import { SourceStatus } from '../../common/enums/source.enum';
import { SourceToken } from './entities/source-token.entity';

export interface AuthenticatedSource {
  token: SourceToken;
  tenantId: string;
  sourceId: string;
}

@Injectable()
export class SourceAuthService {
  constructor(
    @InjectRepository(SourceToken)
    private readonly sourceTokens: Repository<SourceToken>,
  ) {}

  async authenticate(rawToken: string | undefined): Promise<AuthenticatedSource> {
    if (!rawToken) {
      throw new UnauthorizedException('Missing source token');
    }

    const tokenHash = hashToken(rawToken.replace(/^Bearer\s+/i, '').trim());
    const sourceToken = await this.sourceTokens.findOne({
      where: {
        tokenHash,
        active: true,
      },
      relations: {
        source: true,
      },
    });

    if (!sourceToken || sourceToken.source.status !== SourceStatus.Active) {
      throw new UnauthorizedException('Invalid source token');
    }

    if (sourceToken.expiresAt && sourceToken.expiresAt <= new Date()) {
      throw new UnauthorizedException('Expired source token');
    }

    await this.sourceTokens.update(sourceToken.id, { lastUsedAt: new Date() });

    return {
      token: sourceToken,
      tenantId: sourceToken.tenantId,
      sourceId: sourceToken.sourceId,
    };
  }
}
