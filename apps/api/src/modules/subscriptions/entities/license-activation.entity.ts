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

import { Source } from '../../sources/entities/source.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { License } from './license.entity';

@Entity({ name: 'license_activations' })
@Index(['licenseId', 'siteHash'], { unique: true })
export class LicenseActivation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'license_id', type: 'uuid' })
  licenseId: string;

  @ManyToOne(() => License, (license) => license.activations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'license_id' })
  license: License;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'source_id', type: 'uuid', nullable: true })
  sourceId: string | null;

  @ManyToOne(() => Source, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'source_id' })
  source: Source | null;

  @Column({ type: 'varchar', length: 255 })
  siteUrl: string;

  @Column({ type: 'varchar', length: 255 })
  siteHash: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  deactivatedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  activatedAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
