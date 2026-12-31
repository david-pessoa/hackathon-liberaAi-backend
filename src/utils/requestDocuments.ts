import { Document } from '../entities/Document';
import { DocumentType } from '../entities/DocumentType';
import { DocumentReviewStatus, RequestDocumentReview } from '../entities/RequestDocumentReview';
import { getFileHash } from './functions';

export function getDocumentReview(document: Document, reviews: RequestDocumentReview[]) {
  const review = reviews.find(item => item.document.id === document.id);
  if (!review || review.fileHash !== getFileHash(document.file)) return null;

  return {
    status: review.status,
    observation: review.observation,
    reviewedAt: review.reviewedAt,
    reviewedBy: { id: review.reviewedBy.id, name: review.reviewedBy.name },
  };
}

export function getDocumentationStatus(
  requiredTypes: DocumentType[],
  documents: Document[],
  reviews: RequestDocumentReview[]
) {
  const missingDocuments = requiredTypes.filter(type =>
    !documents.some(document => document.documentType.id === type.id)
  );
  const pendingDocumentIds: string[] = [];
  const rejectedDocumentIds: string[] = [];

  for (const document of documents) {
    const review = getDocumentReview(document, reviews);
    if (!review) pendingDocumentIds.push(document.id);
    else if (review.status === DocumentReviewStatus.REJECTED) rejectedDocumentIds.push(document.id);
  }

  return {
    readyForApproval: requiredTypes.length > 0 && missingDocuments.length === 0 &&
      pendingDocumentIds.length === 0 && rejectedDocumentIds.length === 0,
    missingDocuments,
    pendingDocumentIds,
    rejectedDocumentIds,
  };
}
