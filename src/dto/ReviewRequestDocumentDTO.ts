import { DocumentReviewStatus } from '../entities/RequestDocumentReview';

export interface ReviewRequestDocumentDTO {
  status: DocumentReviewStatus;
  observation?: string;
}
