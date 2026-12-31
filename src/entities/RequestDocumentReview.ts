import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Request } from './Request';
import { Document } from './Document';
import { User } from './User';

export enum DocumentReviewStatus {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('request_document_review')
@Unique('UQ_request_document_review', ['request', 'document'])
export class RequestDocumentReview {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Request, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'request_id' })
  request!: Request;

  @ManyToOne(() => Document, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'document_id' })
  document!: Document;

  @Column({ type: 'enum', enum: DocumentReviewStatus, enumName: 'document_review_status' })
  status!: DocumentReviewStatus;

  @Column({ type: 'text', nullable: true })
  observation!: string | null;

  @Column({ name: 'file_hash', type: 'varchar', length: 64 })
  fileHash!: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'reviewed_by' })
  reviewedBy!: User;

  @Column({ name: 'reviewed_at', type: 'timestamptz' })
  reviewedAt!: Date;
}
