import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { BillingProvider } from '../../../common/enums/billing-provider.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'billing_events' })
@Index(['provider', 'externalEventId'], { unique: true })
export class BillingEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid', nullable: true })
  tenantId: string | null;

  @ManyToOne(() => Tenant, (tenant) => tenant.billingEvents, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant | null;

  @Column({ type: 'enum', enum: BillingProvider })
  provider: BillingProvider;

  @Column({ type: 'varchar', length: 255 })
  externalEventId: string;

  @Column({ type: 'varchar', length: 160 })
  eventType: string;

  @Column({ type: 'jsonb', default: {} })
  payload: JsonObject;

  @Column({ type: 'timestamptz', nullable: true })
  processedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  processingError: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  receivedAt: Date;
}
