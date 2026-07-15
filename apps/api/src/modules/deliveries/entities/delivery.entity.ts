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
import { DeliveryStatus } from '../../../common/enums/delivery.enum';
import { EventPurpose } from '../../../common/enums/event.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { ChannelConnection } from '../../channels/entities/channel-connection.entity';
import { NormalizedEvent } from '../../events/entities/normalized-event.entity';
import { Rule } from '../../rules/entities/rule.entity';
import { Source } from '../../sources/entities/source.entity';
import { Template } from '../../templates/entities/template.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { DeliveryAttempt } from './delivery-attempt.entity';

@Entity({ name: 'deliveries' })
@Index(['tenantId', 'status'])
@Index(['tenantId', 'channelType'])
export class Delivery {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.deliveries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'source_id', type: 'uuid' })
  sourceId: string;

  @ManyToOne(() => Source, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'source_id' })
  source: Source;

  @Column({ name: 'event_id', type: 'uuid', nullable: true })
  eventId: string | null;

  @ManyToOne(() => NormalizedEvent, (event) => event.deliveries, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'event_id' })
  event: NormalizedEvent | null;

  @Column({ name: 'rule_id', type: 'uuid', nullable: true })
  ruleId: string | null;

  @ManyToOne(() => Rule, (rule) => rule.deliveries, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'rule_id' })
  rule: Rule | null;

  @Column({ name: 'template_id', type: 'uuid', nullable: true })
  templateId: string | null;

  @ManyToOne(() => Template, (template) => template.deliveries, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'template_id' })
  template: Template | null;

  @Column({ name: 'channel_connection_id', type: 'uuid', nullable: true })
  channelConnectionId: string | null;

  @ManyToOne(() => ChannelConnection, (connection) => connection.deliveries, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'channel_connection_id' })
  channelConnection: ChannelConnection | null;

  @Column({ type: 'enum', enum: ChannelType })
  channelType: ChannelType;

  @Column({ type: 'enum', enum: EventPurpose })
  purpose: EventPurpose;

  @Column({ type: 'enum', enum: DeliveryStatus, default: DeliveryStatus.Created })
  status: DeliveryStatus;

  @Column({ type: 'jsonb', default: {} })
  recipient: JsonObject;

  @Column({ type: 'jsonb', default: {} })
  renderedContent: JsonObject;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @Column({ type: 'timestamptz', nullable: true })
  scheduledAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  sentAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  failedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => DeliveryAttempt, (attempt) => attempt.delivery)
  attempts: DeliveryAttempt[];
}
