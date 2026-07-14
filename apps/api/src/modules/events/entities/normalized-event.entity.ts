import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { EventPurpose } from '../../../common/enums/event.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { Source } from '../../sources/entities/source.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'normalized_events' })
@Index(['sourceId', 'idempotencyKey'], { unique: true })
export class NormalizedEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.events, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'source_id', type: 'uuid' })
  sourceId: string;

  @ManyToOne(() => Source, (source) => source.events, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'source_id' })
  source: Source;

  @Column({ type: 'varchar', length: 120 })
  schemaVersion: string;

  @Column({ type: 'varchar', length: 255 })
  idempotencyKey: string;

  @Column({ type: 'varchar', length: 180 })
  eventType: string;

  @Column({ type: 'enum', enum: EventPurpose, nullable: true })
  purpose: EventPurpose | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  subjectType: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  subjectExternalId: string | null;

  @Column({ type: 'jsonb', default: {} })
  recipient: JsonObject;

  @Column({ type: 'jsonb', default: [] })
  eligibility: JsonObject[];

  @Column({ type: 'jsonb', default: {} })
  data: JsonObject;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @Column({ type: 'timestamptz' })
  occurredAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  receivedAt: Date;

  @OneToMany(() => Delivery, (delivery) => delivery.event)
  deliveries: Delivery[];
}
