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

import { ChannelProvider } from '../../../common/enums/channel.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Contact } from '../../contacts/entities/contact.entity';
import { Source } from '../../sources/entities/source.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'device_tokens' })
@Index(['tenantId', 'tokenHash'], { unique: true })
export class DeviceToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'source_id', type: 'uuid' })
  sourceId: string;

  @ManyToOne(() => Source, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'source_id' })
  source: Source;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId: string | null;

  @ManyToOne(() => Contact, (contact) => contact.deviceTokens, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'contact_id' })
  contact: Contact | null;

  @Column({ type: 'varchar', length: 255 })
  externalContactId: string;

  @Column({ type: 'enum', enum: ChannelProvider })
  provider: ChannelProvider;

  @Column({ type: 'varchar', length: 255 })
  tokenHash: string;

  @Column({ type: 'text' })
  tokenEncrypted: string;

  @Column({ type: 'varchar', length: 40 })
  platform: string;

  @Column({ type: 'varchar', length: 180, nullable: true })
  appIdentifier: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  locale: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  timezone: string | null;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @Column({ type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  revokedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
