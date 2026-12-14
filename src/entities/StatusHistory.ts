import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Occurrence } from './Occurrence';
import { User } from './User';
import { OccurrenceStatus } from '../types/TablesEnums';

@Entity('status_history')
@Unique(['occurrence', 'changedBy'])
export class StatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column()
  observation!: string;

  @Column({
    type: 'enum',
    enum: OccurrenceStatus,
    default: OccurrenceStatus.OPEN,
  })
  previousStatus!: OccurrenceStatus;

  @Column({
    type: 'enum',
    enum: OccurrenceStatus,
    default: OccurrenceStatus.UNDER_ANALYSIS,
  })
  newStatus!: OccurrenceStatus;

  @ManyToOne(() => Occurrence, occurrence => occurrence.statusHistory, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'occurrence_id' })
  occurrence!: Occurrence;

  @ManyToOne(() => User, user => user.statusHistory, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'manager_id' })
  changedBy!: User | null;

  @Column({ type: 'bytea', name: 'image', nullable: true })
  image!: Buffer | null;
}
