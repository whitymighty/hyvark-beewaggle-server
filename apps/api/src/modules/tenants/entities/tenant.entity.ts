import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { JsonObject } from '../../../common/types/json-object.type';
import { AuditLog } from '../../audit/entities/audit-log.entity';
import { BillingEvent } from '../../billing/entities/billing-event.entity';
import { ChannelConnection } from '../../channels/entities/channel-connection.entity';
import { Contact } from '../../contacts/entities/contact.entity';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { Entitlement } from '../../entitlements/entities/entitlement.entity';
import { NormalizedEvent } from '../../events/entities/normalized-event.entity';
import { Rule } from '../../rules/entities/rule.entity';
import { Source } from '../../sources/entities/source.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { Template } from '../../templates/entities/template.entity';

@Entity({ name: 'tenants' })
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  primaryEmail: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @Column({ type: 'timestamptz', nullable: true })
  deletionRequestedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  scheduledDeletionAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamptz' })
  deletedAt: Date | null;

  @OneToMany(() => Source, (source) => source.tenant)
  sources: Source[];

  @OneToMany(() => Subscription, (subscription) => subscription.tenant)
  subscriptions: Subscription[];

  @OneToMany(() => Entitlement, (entitlement) => entitlement.tenant)
  entitlements: Entitlement[];

  @OneToMany(() => Rule, (rule) => rule.tenant)
  rules: Rule[];

  @OneToMany(() => Template, (template) => template.tenant)
  templates: Template[];

  @OneToMany(() => ChannelConnection, (connection) => connection.tenant)
  channelConnections: ChannelConnection[];

  @OneToMany(() => NormalizedEvent, (event) => event.tenant)
  events: NormalizedEvent[];

  @OneToMany(() => Contact, (contact) => contact.tenant)
  contacts: Contact[];

  @OneToMany(() => Delivery, (delivery) => delivery.tenant)
  deliveries: Delivery[];

  @OneToMany(() => BillingEvent, (event) => event.tenant)
  billingEvents: BillingEvent[];

  @OneToMany(() => AuditLog, (auditLog) => auditLog.tenant)
  auditLogs: AuditLog[];
}
