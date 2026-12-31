import { Column, Entity, PrimaryGeneratedColumn, ManyToMany, OneToMany, JoinTable } from 'typeorm';
import { Request } from './Request';
import { DocumentType } from './DocumentType';
import { ColumnNumericTransformer } from '../utils/ColumnNumericTransformer';

@Entity('modalities')
export class Modality {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({default: 'modalityName'})
  fieldname!: string;

  @Column({ type: 'decimal', precision: 4, scale: 2, nullable: true, transformer: new ColumnNumericTransformer(), })
  rate!: number | null;

  @Column({ type: 'int', nullable: true, name: 'number_of_installments' })
  numberOfInstallments!: number | null;

  @Column({ type: 'int', array: true, nullable: true, name: 'installment_options' })
  installmentOptions!: number[] | null;

  @ManyToMany(() => DocumentType, documentType => documentType.modalities)
  @JoinTable({name: 'modality_document_type'})
  documentTypes!: DocumentType[]

  @OneToMany(() => Request, request => request.modality)
  requests!: Request[];
}
