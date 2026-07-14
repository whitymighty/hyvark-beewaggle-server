import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { JsonObject } from '../../../common/types/json-object.type';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'audit_logs' })
@Index(['tenantId', 'action'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid', nullable: true })
  tenantId: string | null;

  @ManyToOne(() => Tenant, (tenant) => tenant.auditLogs, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant | null;

  @Column({ type: 'varchar', length: 160 })
  action: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  actorType: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  actorId: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  entityType: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  entityId: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
