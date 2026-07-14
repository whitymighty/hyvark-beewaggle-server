import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { EventPurpose } from '../../../common/enums/event.enum';
import { RuleStatus } from '../../../common/enums/rule.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { Source } from '../../sources/entities/source.entity';
import { Template } from '../../templates/entities/template.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'rules' })
@Index(['tenantId', 'sourceId', 'eventType'])
export class Rule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.rules, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'source_id', type: 'uuid', nullable: true })
  sourceId: string | null;

  @ManyToOne(() => Source, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'source_id' })
  source: Source | null;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'varchar', length: 180 })
  eventType: string;

  @Column({ type: 'enum', enum: EventPurpose })
  purpose: EventPurpose;

  @Column({ type: 'enum', enum: RuleStatus, default: RuleStatus.Disabled })
  status: RuleStatus;

  @Column({ type: 'jsonb', default: [] })
  conditions: JsonObject[];

  @Column({ type: 'jsonb', default: [] })
  actions: JsonObject[];

  @Column({ type: 'int', default: 0 })
  delaySeconds: number;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ type: 'varchar', length: 120, nullable: true })
  presetKey: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => Template, (template) => template.rule)
  templates: Template[];

  @OneToMany(() => Delivery, (delivery) => delivery.rule)
  deliveries: Delivery[];
}
