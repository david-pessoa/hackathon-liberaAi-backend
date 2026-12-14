import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OccurrencePriority, OccurrenceRating, OccurrenceStatus } from '../types/TablesEnums';
import { User } from './User';
import { Category } from './Category';
import { OccurrenceView } from './OccurrenceView';
import { StatusHistory } from './StatusHistory';
import { Comment } from './Comment';
import { OccurrenceRequest } from './OccurrenceRequest';

@Entity('occurrences')
export class Occurrence {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column()
  description!: string;

  @Column({
    type: 'enum',
    enum: OccurrenceStatus,
    default: OccurrenceStatus.OPEN,
  })
  status!: OccurrenceStatus;

  @Column({
    type: 'enum',
    enum: OccurrencePriority,
    default: OccurrencePriority.LOW,
  })
  priority!: OccurrencePriority;

  @Column()
  location!: string;

  @Column({ type: 'bytea', name: 'image', nullable: true })
  image!: Buffer | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({
    type: 'enum',
    enum: OccurrenceRating,
    nullable: true,
  })
  rating!: OccurrenceRating | null;

  @ManyToOne(() => User, user => user.requestedOccurrences, { nullable: false })
  @JoinColumn({ name: 'requester_id' })
  requester!: User;

  @ManyToOne(() => User, user => user.assignedOccurrences, { nullable: true })
  @JoinColumn({ name: 'employee_id' })
  assignedEmployee!: User | null;

  @ManyToOne(() => Category, category => category.occurrence, { nullable: false })
  @JoinColumn({ name: 'category_id' })
  category!: Category;

  @OneToMany(() => OccurrenceView, occurrenceViews => occurrenceViews.occurrence)
  views!: OccurrenceView[];

  @OneToMany(() => StatusHistory, statusHistory => statusHistory.occurrence)
  statusHistory!: StatusHistory[];

  @OneToMany(() => Comment, comment => comment.occurrence)
  comments!: Comment[];

  @OneToMany(() => OccurrenceRequest, occurrenceRequest => occurrenceRequest.occurrence)
  occurrenceRequests!: OccurrenceRequest[];
}
