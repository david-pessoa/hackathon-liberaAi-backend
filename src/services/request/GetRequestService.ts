import { AppError } from '../../middlewares/errorHandler';
import { RequestDocumentReview } from '../../entities/RequestDocumentReview';
import { requestRepository } from '../../repositories/RequestRepository';
import { requestViewRepository } from '../../repositories/RequestViewRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID, priceTable } from '../../utils/functions';
import { getDocumentationStatus, getDocumentReview } from '../../utils/requestDocuments';

export class GetRequestService {
  async execute(requestId: string, loggedUserId: string) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    const request = await requestRepository.findOne({
      relationLoadStrategy: 'query',
      relations: [
        'client',
        'client.role',
        'analyst',
        'analyst.role',
        'modality',
        'modality.documentTypes',
        'documents',
        'documents.documentType',
      ],
      where: { id: requestId },
    });

    if (!request) {
      throw new AppError(404, 'ID de solicitação de crédito inexistente');
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where: { id: loggedUserId },
    });

    if (!loggedUser) {
      throw new AppError(
        500,
        'ID do usuário logado fornecido na requisição não existe na base de dados'
      );
    }

    if (loggedUser.role.name === 'CLIENT' && loggedUser.id !== request.client.id) {
      throw new AppError(
        403,
        'Cliente não possui permissão para acessar esta solicitação de crédito'
      );
    }

    const hasAlreadySeen = await requestViewRepository.findOne({
      where: {
        request: { id: request.id },
        user: { id: loggedUserId },
      },
    });

    if (!hasAlreadySeen) {
      const firstView = requestViewRepository.create({
        request,
        user: loggedUser,
      });

      await requestViewRepository.save(firstView);
    }

    let isAbove30perCent = false;

    if (request.modality.rate && request.modality.numberOfInstallments && request.client.income) {
      const pmt = priceTable(
        request.value,
        request.modality.rate,
        request.modality.numberOfInstallments
      );
      if (pmt > request.client.income * 0.3) {
        isAbove30perCent = true;
      }
    }

    const reviews = await requestRepository.manager.getRepository(RequestDocumentReview).find({
      where: { request: { id: requestId } },
      relations: ['document', 'reviewedBy'],
    });

    return {
      request: {
        id: request.id,
        status: request.status,
        risk: request.risk,
        value: request.value,
        purpose: request.purpose,
        hasSeen: true,
        client: {
          id: request.client.id,
          cpf: request.client.cpf,
          name: request.client.name,
          email: request.client.email,
          phone: request.client.phone,
          income: request.client.income,
          lastAccess: request.client.lastAccess,
          image: request.client.image ? `/api/users/${request.client.id}/image` : null,
          role: request.client.role.name,
        },
        analyst: request.analyst
          ? {
              id: request.analyst.id,
              cpf: request.analyst.cpf,
              name: request.analyst.name,
              email: request.analyst.email,
              phone: request.analyst.phone,
              image: request.analyst.image ? `/api/users/${request.analyst.id}/image` : null,
              role: request.analyst.role.name,
            }
          : null,
        modality: request.modality,
        isAbove30perCent,
        documentation: getDocumentationStatus(request.modality.documentTypes, request.documents, reviews),
        documents: request.documents.map(document => ({
          id: document.id,
          documentType: document.documentType,
          filePath: `/api/documents/file/${document.id}`,
          fileName: document.fileName,
          fileExtension: document.fileExtension,
          review: getDocumentReview(document, reviews),
        })),
      },
    };
  }
}
export const getRequestService = new GetRequestService();
