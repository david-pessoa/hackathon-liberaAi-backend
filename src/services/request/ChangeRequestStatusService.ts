import { ChangeRequestStatusDTO } from '../../dto/ChangeRequestStatusDTO';
import { AppError } from '../../middlewares/errorHandler';
import { requestRepository } from '../../repositories/RequestRepository';
import { userRepository } from '../../repositories/UserRepository';
import { Request as CreditRequest } from '../../entities/Request';
import { StatusHistory } from '../../entities/StatusHistory';
import { RequestDocumentReview } from '../../entities/RequestDocumentReview';
import { isRequestStatus, RequestStatus } from '../../types/TablesEnums';
import { isUUID } from '../../utils/functions';
import { getDocumentationStatus } from '../../utils/requestDocuments';

export class ChangeRequestStatusService {
  async execute(requestId: string, loggedUserId: string, dados: ChangeRequestStatusDTO) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    return requestRepository.manager.transaction(async manager => {
      const requests = manager.getRepository(CreditRequest);
      const histories = manager.getRepository(StatusHistory);
      // Use the same lock as supplementary uploads and document reviews.
      const lockedRequest = await requests.findOne({
        where: { id: requestId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lockedRequest) {
        throw new AppError(404, 'ID de solicitação de crédito inexistente');
      }

      const request = await requests.findOneOrFail({
        relationLoadStrategy: 'query',
        relations: [
          'client',
          'client.role',
          'analyst',
          'analyst.role',
          'modality',
          'modality.documentTypes',
          'documents.documentType',
          'views',
          'views.user',
        ],
        where: { id: requestId },
      });

      const loggedUser = await userRepository.findOne({
        relations: ['role'],
        where: { id: loggedUserId },
      });

      if (!loggedUser) {
        throw new AppError(500, 'Não foi possível obter o ID do usuário logado pela requisição');
      }

      if (!dados || !dados.status || !isRequestStatus(dados.status)) {
        throw new AppError(400, 'Status fornecido é inválido');
      }

      if (
        loggedUser.role.name === 'CLIENT' &&
        dados.status !== RequestStatus.CANCELLED &&
        dados.status !== RequestStatus.CONTRACTED
      ) {
        throw new AppError(
          403,
          'Clientes podem apenas alterar o status da solicitação para CANCELLED ou CONTRACTED'
        );
      }

      if (loggedUser.role.name !== 'CLIENT' && dados.status === RequestStatus.CONTRACTED) {
        throw new AppError(
          403,
          'Apenas o Cliente pode alterar o status da solicitação para CONTRACTED'
        );
      }

      if (request.client.id !== loggedUserId && loggedUser.role.name === 'CLIENT') {
        throw new AppError(403, 'Apenas o cliente que realizou a solicitação pode alterá-la');
      }

      if (
        request.status === RequestStatus.CANCELLED ||
        request.status === RequestStatus.REJECTED ||
        request.status === RequestStatus.CONTRACTED
      ) {
        throw new AppError(403, 'Não é possível alterar o status de uma solicitação em estado final');
      }

      if (
        (request.status === RequestStatus.REQUESTED &&
          dados.status !== RequestStatus.UNDER_ANALYSIS &&
          dados.status !== RequestStatus.CANCELLED) ||
        (request.status === RequestStatus.UNDER_ANALYSIS &&
          dados.status !== RequestStatus.PENDING_DOCUMENTATION &&
          dados.status !== RequestStatus.REJECTED &&
          dados.status !== RequestStatus.CANCELLED &&
          dados.status !== RequestStatus.APPROVED) ||
        (request.status === RequestStatus.PENDING_DOCUMENTATION &&
          dados.status !== RequestStatus.UNDER_ANALYSIS &&
          dados.status !== RequestStatus.REJECTED &&
          dados.status !== RequestStatus.CANCELLED) ||
        (request.status === RequestStatus.APPROVED &&
          dados.status !== RequestStatus.CANCELLED &&
          dados.status !== RequestStatus.CONTRACTED)
      ) {
        throw new AppError(
          403,
          `Não é possível mover a solicitação do status ${request.status} para o status ${dados.status}`
        );
      }

      if (dados.observation != null && typeof dados.observation !== 'string') {
        throw new AppError(400, 'A observação deve ser um texto');
      }
      const observation = dados.observation?.trim() || null;
      const statusesRequiringObservation = [
        RequestStatus.REJECTED,
        RequestStatus.CANCELLED,
        RequestStatus.PENDING_DOCUMENTATION,
      ];
      if (!observation && statusesRequiringObservation.includes(dados.status)) {
        throw new AppError(
          403,
          'A observação é obrigatória em reprovações, cancelamentos ou pendências de documentação'
        );
      }

      if (dados.status === RequestStatus.APPROVED) {
        if (!request.modality.documentTypes.length) {
          throw new AppError(
            409,
            'Os documentos obrigatórios desta modalidade ainda não foram configurados'
          );
        }
        const reviews = await manager.getRepository(RequestDocumentReview).find({
          where: { request: { id: requestId } },
          relations: ['document', 'reviewedBy'],
        });
        const documentation = getDocumentationStatus(
          request.modality.documentTypes, request.documents, reviews
        );
        if (!documentation.readyForApproval) {
          throw new AppError(
            409,
            'Não é possível aprovar: existem documentos obrigatórios ausentes, reprovados ou ainda não validados'
          );
        }
      }

      const changeRequestStatusRecord = histories.create({
        newStatus: dados.status,
        previousStatus: request.status,
        observation,
        request,
        changedBy: loggedUser,
      });

      request.status = dados.status;

      await requests.save(request);
      await histories.save(changeRequestStatusRecord);

      return {
        request: {
          id: request.id,
          status: request.status,
          risk: request.risk,
          value: request.value,
          purpose: request.purpose,
          hasSeen: request.views.some(view => view.user.id === loggedUserId) ?? false,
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
        },
      };
    });
  }
}
export const changeRequestStatusService = new ChangeRequestStatusService();
