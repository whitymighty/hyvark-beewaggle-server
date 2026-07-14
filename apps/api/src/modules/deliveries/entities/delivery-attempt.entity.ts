import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { DeliveryAttemptStatus } from '../../../common/enums/delivery.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { Delivery } from './delivery.entity';

@Entity({ name: 'delivery_attempts' })
export class DeliveryAttempt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'delivery_id', type: 'uuid' })
  deliveryId: string;

  @ManyToOne(() => Delivery, (delivery) => delivery.attempts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'delivery_id' })
  delivery: Delivery;

  @Column({ type: 'int' })
  attemptNumber: number;

  @Column({
    type: 'enum',
    enum: DeliveryAttemptStatus,
    default: DeliveryAttemptStatus.Pending,
  })
  status: DeliveryAttemptStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  providerMessageId: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  errorCode: string | null;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;

  @Column({ type: 'jsonb', default: {} })
  requestSnapshot: JsonObject;

  @Column({ type: 'jsonb', default: {} })
  responseSnapshot: JsonObject;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
