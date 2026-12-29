import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Request } from './Request';
import { User } from './User';
import { RequestStatus } from '../types/TablesEnums';

@Entity('status_history')
export class StatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ type: 'varchar', nullable: true })
  observation!: string | null;

  @Column({
    type: 'enum',
    enum: RequestStatus,
    default: RequestStatus.REQUESTED,
  })
  previousStatus!: RequestStatus;

  @Column({
    type: 'enum',
    enum: RequestStatus,
    default: RequestStatus.UNDER_ANALYSIS,
  })
  newStatus!: RequestStatus;

  @ManyToOne(() => Request, request => request.statusHistory, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'request_id' })
  request!: Request;

  @ManyToOne(() => User, user => user.statusHistory, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'analyst_id' })
  changedBy!: User;
}
