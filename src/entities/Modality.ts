import { Column, Entity, PrimaryGeneratedColumn, ManyToMany, OneToMany } from 'typeorm';
import { Request } from './Request';

@Entity('modalities')
export class Modality {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({type: 'decimal', precision: 4, scale: 2, nullable: true })
  rate!: number | null;

  @Column({type: 'int', nullable: true, name: 'number_of_installments' })
  numberOfInstallments!: number | null;

  @OneToMany(() => Request, requests => requests.modality)
  requests!: Request[];
}
