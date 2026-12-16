import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Role } from './Role';
import { StatusHistory } from './StatusHistory';
import { Comment } from './Comment';
import { Request } from './Request';
import { RequestView } from './RequestView';
import { Document } from './Document';
import { ColumnNumericTransformer } from '../utils/ColumnNumericTransformer';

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

  @Column({type: 'varchar', length: 15})
  phone!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, transformer: new ColumnNumericTransformer(), })
  income!: number | null;

  @Column()
  password!: string;

  @CreateDateColumn({ type: 'date', name: 'last_access' })
  lastAccess!: Date;

  @Column({ type: 'bytea', name: 'image', nullable: true })
  image!: Buffer | null;

  @ManyToOne(() => Role, role => role.users, { nullable: false })
  @JoinColumn({ name: 'role_id' })
  role!: Role;

  @OneToMany(() => Request, request => request.client)
  clientRequests!: Request[];

  @OneToMany(() => Request, request => request.analyst)
  assignedRequests!: Request[];

  @OneToMany(() => RequestView, requestView => requestView.user)
  viewedRequests!: RequestView[];

  @OneToMany(() => StatusHistory, statusHistory => statusHistory.changedBy)
  statusHistory!: StatusHistory[];

  @OneToMany(() => Comment, comment => comment.user)
  comments!: Comment[];

  @OneToMany(() => Document, document => document.client)
  documents!: Document[];
}
