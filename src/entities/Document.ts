import { Column, Entity, JoinColumn, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './User';
import { Request } from './Request';
import { DocumentType } from './DocumentType';

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'bytea', nullable: false })
  file!: Buffer;

  @Column({ type: 'varchar', length: 10, name: 'file_extension' })
  fileExtension!: string;

  @Column({ type: 'varchar', length: 100, name: 'file_name' })
  fileName!: string;

  @ManyToOne(() => User, client => client.documents, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client!: User;

  @ManyToOne(() => DocumentType, documentType => documentType.documents, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  documentType!: DocumentType;

  @ManyToMany(() => Request, request => request.documents, { onDelete: 'CASCADE' })
  requests!: Request[];
}
