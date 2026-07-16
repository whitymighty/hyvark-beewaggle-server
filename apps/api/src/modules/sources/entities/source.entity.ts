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

import {
  SourceProvider,
  SourceStatus,
  SourceType,
} from '../../../common/enums/source.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { ChannelConnection } from '../../channels/entities/channel-connection.entity';
import { Contact } from '../../contacts/entities/contact.entity';
import { NormalizedEvent } from '../../events/entities/normalized-event.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'sources' })
@Index(['tenantId', 'provider', 'externalRef'], { unique: true })
@Index(['provider', 'externalRef'], { unique: true })
export class Source {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.sources, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'enum', enum: SourceType })
  type: SourceType;

  @Column({ type: 'enum', enum: SourceProvider })
  provider: SourceProvider;

  @Column({ type: 'varchar', length: 180 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  externalRef: string;

  @Column({ type: 'enum', enum: SourceStatus, default: SourceStatus.Active })
  status: SourceStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  domain: string | null;

  @Column({ type: 'varchar', length: 12, nullable: true })
  defaultCurrency: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  timezone: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  locale: string | null;

  @Column({ type: 'jsonb', default: {} })
  capabilities: JsonObject;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @Column({ type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  disconnectedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => NormalizedEvent, (event) => event.source)
  events: NormalizedEvent[];

  @OneToMany(() => Contact, (contact) => contact.source)
  contacts: Contact[];

  @OneToMany(() => ChannelConnection, (connection) => connection.source)
  channelConnections: ChannelConnection[];
}
