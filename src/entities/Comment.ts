import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Occurrence } from './Occurrence';
import { User } from './User';

@Entity('comments')
@Unique(['occurrence', 'user'])
export class Comment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ nullable: false })
  content!: string;

  @ManyToOne(() => Occurrence, occurrence => occurrence.comments, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'occurrence_id' })
  occurrence!: Occurrence;

  @ManyToOne(() => User, user => user.comments, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'bytea', name: 'image', nullable: true })
  image!: Buffer | null;
}
