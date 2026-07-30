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
import { ChannelConnection } from '../../channels/entities/channel-connection.entity';
import { Source } from '../../sources/entities/source.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

export enum PhoneVerificationStatus {
  Pending = 'pending',
  Verified = 'verified',
  Failed = 'failed',
  Expired = 'expired',
}

export enum PhoneVerificationPurpose {
  PhoneVerification = 'phone_verification',
  LoginTwoFactor = 'login_2fa',
}

@Entity({ name: 'phone_verifications' })
@Index(['tenantId', 'sourceId', 'externalContactId'])
@Index(['tenantId', 'sourceId', 'phone'])
export class PhoneVerification {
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

  @Column({ name: 'channel_connection_id', type: 'uuid', nullable: true })
  channelConnectionId: string | null;

  @ManyToOne(() => ChannelConnection, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'channel_connection_id' })
  channelConnection: ChannelConnection | null;

  @Column({ type: 'varchar', length: 80 })
  phone: string;

  @Column({
    type: 'varchar',
    length: 40,
    default: PhoneVerificationPurpose.PhoneVerification,
  })
  purpose: PhoneVerificationPurpose;

  @Column({ name: 'external_contact_id', type: 'varchar', length: 255, nullable: true })
  externalContactId: string | null;

  @Column({ name: 'code_hash', type: 'varchar', length: 255 })
  codeHash: string;

  @Column({ name: 'code_salt', type: 'varchar', length: 80 })
  codeSalt: string;

  @Column({ type: 'enum', enum: PhoneVerificationStatus, default: PhoneVerificationStatus.Pending })
  status: PhoneVerificationStatus;

  @Column({ name: 'attempt_count', type: 'int', default: 0 })
  attemptCount: number;

  @Column({ name: 'max_attempts', type: 'int', default: 5 })
  maxAttempts: number;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt: Date | null;

  @Column({ name: 'verified_at', type: 'timestamptz', nullable: true })
  verifiedAt: Date | null;

  @Column({ name: 'failed_at', type: 'timestamptz', nullable: true })
  failedAt: Date | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
