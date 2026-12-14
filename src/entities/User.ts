import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Role } from './Role';
import { Category } from './Category';
import { Occurrence } from './Occurrence';
import { OccurrenceView } from './OccurrenceView';
import { StatusHistory } from './StatusHistory';
import { Comment } from './Comment';
import { OccurrenceRequest } from './OccurrenceRequest';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  cpf!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  phone!: string;

  @Column()
  address!: string;

  @Column()
  password!: string;

  @Column({ type: 'bytea', name: 'image', nullable: true })
  image!: Buffer | null;

  @ManyToOne(() => Role, role => role.users, { nullable: false })
  @JoinColumn({ name: 'role_id' })
  role!: Role;

  @ManyToMany(() => Category, categories => categories.users, { nullable: true })
  @JoinTable()
  categories!: Category[] | null;

  @OneToMany(() => Occurrence, occurrence => occurrence.requester)
  requestedOccurrences!: Occurrence[];

  @OneToMany(() => Occurrence, occurrence => occurrence.assignedEmployee)
  assignedOccurrences!: Occurrence[];

  @OneToMany(() => OccurrenceView, occurrenceViews => occurrenceViews.user)
  viewedOccurrences!: OccurrenceView[];

  @OneToMany(() => StatusHistory, statusHistory => statusHistory.changedBy)
  statusHistory!: StatusHistory[];

  @OneToMany(() => Comment, comment => comment.user)
  comments!: Comment[];

  @OneToMany(() => OccurrenceRequest, occurrenceRequest => occurrenceRequest.requestedBy)
  closeOccurrenceRequests!: OccurrenceRequest[];

  @OneToMany(() => OccurrenceRequest, occurrenceRequest => occurrenceRequest.reviewedBy)
  reviewedOccurrences!: OccurrenceRequest[];
}
