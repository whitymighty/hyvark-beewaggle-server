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

import { LicenseStatus } from '../../../common/enums/subscription.enum';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { LicenseActivation } from './license-activation.entity';
import { Subscription } from './subscription.entity';

@Entity({ name: 'licenses' })
export class License {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'subscription_id', type: 'uuid', nullable: true })
  subscriptionId: string | null;

  @ManyToOne(() => Subscription, (subscription) => subscription.licenses, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'subscription_id' })
  subscription: Subscription | null;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255 })
  licenseKeyHash: string;

  @Column({ type: 'enum', enum: LicenseStatus, default: LicenseStatus.Active })
  status: LicenseStatus;

  @Column({ type: 'int', default: 1 })
  activationLimit: number;

  @Column({ type: 'int', default: 0 })
  activationCount: number;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  revokedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => LicenseActivation, (activation) => activation.license)
  activations: LicenseActivation[];
}
