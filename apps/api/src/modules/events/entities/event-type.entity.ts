import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { EventPurpose } from '../../../common/enums/event.enum';
import { JsonObject } from '../../../common/types/json-object.type';

@Entity({ name: 'event_types' })
export class EventType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 180, unique: true })
  key: string;

  @Column({ type: 'varchar', length: 120 })
  category: string;

  @Column({ type: 'enum', enum: EventPurpose })
  defaultPurpose: EventPurpose;

  @Column({ type: 'varchar', length: 120 })
  schemaVersion: string;

  @Column({ type: 'jsonb', default: {} })
  schema: JsonObject;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
