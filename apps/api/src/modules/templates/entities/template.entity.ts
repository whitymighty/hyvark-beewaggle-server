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

import { ChannelType } from '../../../common/enums/channel.enum';
import { EventPurpose } from '../../../common/enums/event.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { Rule } from '../../rules/entities/rule.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'templates' })
@Index(['tenantId', 'key', 'channelType', 'locale'], { unique: true })
export class Template {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.templates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'rule_id', type: 'uuid', nullable: true })
  ruleId: string | null;

  @ManyToOne(() => Rule, (rule) => rule.templates, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'rule_id' })
  rule: Rule | null;

  @Column({ type: 'varchar', length: 120 })
  key: string;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'enum', enum: ChannelType })
  channelType: ChannelType;

  @Column({ type: 'enum', enum: EventPurpose })
  purpose: EventPurpose;

  @Column({ type: 'varchar', length: 40, default: 'default' })
  locale: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  subject: string | null;

  @Column({ type: 'text', nullable: true })
  htmlBody: string | null;

  @Column({ type: 'text', nullable: true })
  textBody: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string | null;

  @Column({ type: 'text', nullable: true })
  body: string | null;

  @Column({ type: 'jsonb', default: {} })
  payload: JsonObject;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => Delivery, (delivery) => delivery.template)
  deliveries: Delivery[];
}
