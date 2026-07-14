import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogs: Repository<AuditLog>,
  ) {}

  findAll(tenantId?: string, action?: string) {
    return this.auditLogs.find({
      where: {
        ...(tenantId ? { tenantId } : {}),
        ...(action ? { action } : {}),
      },
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }
}
