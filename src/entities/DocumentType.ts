import { Column, Entity, ManyToMany, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { Document } from './Document';
import { Modality } from './Modality';

@Entity('document_types')
export class DocumentType {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 500, nullable: false })
  name!: string;

  @Column({ type: 'varchar', length: 500 })
  fieldName!: string;

  @ManyToMany(() => Modality, modality => modality.documentTypes, {onDelete: 'CASCADE'})
  modalities!: Modality[]

  @OneToMany(() => Document, document => document.documentType)
  documents!: Document[]
}
