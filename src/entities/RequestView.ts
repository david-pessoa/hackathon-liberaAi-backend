import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from './User';
import { Request } from './Request';

@Entity('request_views')
@Unique(['request', 'user'])
export class RequestView {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'viewed_at' })
  viewedAt!: Date;

  @ManyToOne(() => Request, request => request.views, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'request_id' })
  request!: Request;

  @ManyToOne(() => User, user => user.viewedRequests, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
