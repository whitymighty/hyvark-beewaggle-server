import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { JsonObject } from '../../../common/types/json-object.type';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'analytics_rollups' })
@Index(['tenantId', 'bucket', 'bucketStart', 'dimensionKey', 'dimensionValue'])
export class AnalyticsRollup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 40 })
  bucket: string;

  @Column({ type: 'timestamptz' })
  bucketStart: Date;

  @Column({ type: 'varchar', length: 120 })
  metricKey: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  dimensionKey: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  dimensionValue: string | null;

  @Column({ type: 'bigint', default: 0 })
  value: string;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
