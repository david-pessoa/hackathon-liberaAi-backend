import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Occurrence } from './Occurrence';
import { User } from './User';

@Entity('occurrence_views')
@Unique(['occurrence', 'user'])
export class OccurrenceView {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'viewed_at' })
  viewedAt!: Date;

  @ManyToOne(() => Occurrence, occurrence => occurrence.views, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'occurrence_id' })
  occurrence!: Occurrence;

  @ManyToOne(() => User, user => user.viewedOccurrences, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User | null;
}
