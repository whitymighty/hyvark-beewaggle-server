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
  ChannelProvider,
  ChannelType,
} from '../../../common/enums/channel.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { Source } from '../../sources/entities/source.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity({ name: 'channel_connections' })
@Index(['tenantId', 'sourceId', 'type', 'provider'])
export class ChannelConnection {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.channelConnections, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'source_id', type: 'uuid', nullable: true })
  sourceId: string | null;

  @ManyToOne(() => Source, (source) => source.channelConnections, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'source_id' })
  source: Source | null;

  @Column({ type: 'enum', enum: ChannelType })
  type: ChannelType;

  @Column({ type: 'enum', enum: ChannelProvider })
  provider: ChannelProvider;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @Column({ type: 'text', nullable: true })
  encryptedCredentials: string | null;

  @Column({ type: 'jsonb', default: {} })
  settings: JsonObject;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @Column({ type: 'timestamptz', nullable: true })
  lastVerifiedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => Delivery, (delivery) => delivery.channelConnection)
  deliveries: Delivery[];
}
