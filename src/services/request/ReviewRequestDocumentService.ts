import { ReviewRequestDocumentDTO } from '../../dto/ReviewRequestDocumentDTO';
import { Request as CreditRequest } from '../../entities/Request';
import { DocumentReviewStatus, RequestDocumentReview } from '../../entities/RequestDocumentReview';
import { User } from '../../entities/User';
import { AppError } from '../../middlewares/errorHandler';
import { requestRepository } from '../../repositories/RequestRepository';
import { RequestStatus } from '../../types/TablesEnums';
import { getFileHash, isUUID } from '../../utils/functions';
import { getDocumentReview } from '../../utils/requestDocuments';

export class ReviewRequestDocumentService {
  async execute(requestId: string, documentId: string, loggedUserId: string, dados: ReviewRequestDocumentDTO) {
    if (!isUUID(requestId) || !isUUID(documentId)) {
      throw new AppError(400, 'ID de solicitacao ou documento invalido');
    }
    if (!dados || !Object.values(DocumentReviewStatus).includes(dados.status)) {
      throw new AppError(400, 'Informe APPROVED ou REJECTED para o documento');
    }
    if (dados.observation !== undefined && typeof dados.observation !== 'string') {
      throw new AppError(400, 'A observacao deve ser um texto');
    }
    const observation = dados.observation?.trim() || null;
    if (dados.status === DocumentReviewStatus.REJECTED && !observation) {
      throw new AppError(400, 'Informe o motivo da reprovacao do documento');
    }

    return requestRepository.manager.transaction(async manager => {
      const reviewer = await manager.getRepository(User).findOne({
        where: { id: loggedUserId }, relations: ['role'],
      });
      if (!reviewer || !['ANALYST', 'ADMIN'].includes(reviewer.role.name)) {
        throw new AppError(403, 'Apenas analistas e administradores podem validar documentos');
      }

      const requests = manager.getRepository(CreditRequest);
      const locked = await requests.findOne({
        where: { id: requestId }, lock: { mode: 'pessimistic_write' },
      });
      if (!locked) throw new AppError(404, 'Solicitacao inexistente');

      if (![RequestStatus.UNDER_ANALYSIS, RequestStatus.PENDING_DOCUMENTATION].includes(locked.status)) {
        throw new AppError(403, 'A solicitacao deve estar em analise ou pendente de documentacao');
      }
      const request = await requests.findOneOrFail({
        where: { id: requestId }, relations: ['documents'],
      });
      const document = request.documents.find(item => item.id === documentId);
      if (!document) throw new AppError(404, 'Documento nao anexado a esta solicitacao');

      const reviews = manager.getRepository(RequestDocumentReview);
      const previousReview = await reviews.findOne({
        where: { request: { id: requestId }, document: { id: documentId } },
      });
      const review = await reviews.save(reviews.create({
        id: previousReview?.id,
        request,
        document,
        status: dados.status,
        observation,
        fileHash: getFileHash(document.file),
        reviewedBy: reviewer,
        reviewedAt: new Date(),
      }));

      return { documentId, review: getDocumentReview(document, [review]) };
    });
  }
}

export const reviewRequestDocumentService = new ReviewRequestDocumentService();
