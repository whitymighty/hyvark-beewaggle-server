import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { BillingInterval } from '../../../common/enums/billing-interval.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Feature } from './feature.entity';
import { Subscription } from './subscription.entity';

@Entity({ name: 'plans' })
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 80, unique: true })
  key: string;

  @Column({ type: 'varchar', length: 140 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'jsonb', default: {} })
  limits: JsonObject;

  @Column({ type: 'varchar', length: 40, nullable: true })
  billingInterval: BillingInterval | null;

  @Column({ type: 'boolean', default: true })
  visible: boolean;

  @Column({ type: 'jsonb', default: {} })
  metadata: JsonObject;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => Subscription, (subscription) => subscription.plan)
  subscriptions: Subscription[];

  @ManyToMany(() => Feature, (feature) => feature.plans)
  @JoinTable({
    name: 'plan_features',
    joinColumn: { name: 'plan_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'feature_id', referencedColumnName: 'id' },
  })
  selectedFeatures: Feature[];
}
