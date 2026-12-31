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

import { RequestRisk, RequestStatus } from '../types/TablesEnums';
import { User } from './User';
import { StatusHistory } from './StatusHistory';
import { Comment } from './Comment';
import { RequestView } from './RequestView';
import { Modality } from './Modality';
import { Document } from './Document';
import { ColumnNumericTransformer } from '../utils/ColumnNumericTransformer';

@Entity('requests')
export class Request {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'enum',
    enum: RequestStatus,
    default: RequestStatus.REQUESTED,
  })
  status!: RequestStatus;

  @Column({
    type: 'enum',
    enum: RequestRisk,
    default: RequestRisk.LOW,
  })
  risk!: RequestRisk;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: new ColumnNumericTransformer(), })
  value!: number;

  @Column({ type: 'int', nullable: true })
  installments!: number | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  purpose!: string | null;

  @Column({ type: 'jsonb', default: {} })
  questionnaireData!: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => User, client => client.clientRequests, { nullable: false })
  @JoinColumn({ name: 'client_id' })
  client!: User;

  @ManyToOne(() => User, client => client.assignedRequests, { nullable: true })
  @JoinColumn({ name: 'analyst_id' })
  analyst!: User | null;

  @ManyToOne(() => Modality, modality => modality.requests, { nullable: false })
  @JoinColumn({ name: 'modality_id' })
  modality!: Modality;

  @OneToMany(() => RequestView, requestView => requestView.request)
  views!: RequestView[];

  @OneToMany(() => StatusHistory, statusHistory => statusHistory.request)
  statusHistory!: StatusHistory[];

  @OneToMany(() => Comment, comment => comment.request)
  comments!: Comment[];

  @ManyToMany(() => Document, document => document.requests)
  @JoinTable({name: 'request_document'})
  documents!: Document[];
}
