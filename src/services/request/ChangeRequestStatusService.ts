import { ChangeRequestStatusDTO } from '../../dto/ChangeRequestStatusDTO';
import { AppError } from '../../middlewares/errorHandler';
import { requestRepository } from '../../repositories/RequestRepository';
import { statusHistoryRepository } from '../../repositories/StatusHistoryRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isRequestStatus, RequestStatus } from '../../types/TablesEnums';
import { isUUID } from '../../utils/functions';

export class ChangeRequestStatusService {
  async execute(requestId: string, loggedUserId: string, dados: ChangeRequestStatusDTO) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    const request = await requestRepository.findOne({
      relations: [
        'client',
        'client.role',
        'analyst',
        'analyst.role',
        'modality',
        'views',
        'views.user',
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
      throw new AppError(500, 'Não foi possível obter o ID do usuário logado pela requisição');
    }

    if (!dados.status || !isRequestStatus(dados.status)) {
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

    if(request.client.id !== loggedUserId && loggedUser.role.name === 'CLIENT') {
      throw new AppError(403, 'Apenas o cliente que realizou a solicitação pode alterá-la')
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

    if (
      !dados.observation &&
      (dados.status === RequestStatus.REJECTED || dados.status === RequestStatus.CANCELLED)
    ) {
      throw new AppError(
        403,
        'A observação é obrigatória em reprovações ou cancelamentos da solicitação'
      );
    }

    const changeRequestStatusRecord = statusHistoryRepository.create({
      newStatus: dados.status,
      previousStatus: request.status,
      observation: dados.observation ?? null,
      request,
      changedBy: loggedUser,
    });

    request.status = dados.status;

    await requestRepository.save(request);
    await statusHistoryRepository.save(changeRequestStatusRecord);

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
  }
}
export const changeRequestStatusService = new ChangeRequestStatusService();
