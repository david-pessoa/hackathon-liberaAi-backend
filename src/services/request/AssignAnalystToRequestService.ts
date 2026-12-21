import { AppError } from '../../middlewares/errorHandler';
import { requestRepository } from '../../repositories/RequestRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID } from '../../utils/functions';

export class AssignAnalystToRequestService {
  async execute(requestId: string, analystId: string, loggedUserId: string) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    if (!isUUID(analystId)) {
      throw new AppError(400, 'ID de usuário analista de crédito inválido');
    }

    const request = await requestRepository.findOne({
      relations: ['client', 'client.role', 'analyst', 'modality', 'views', 'views.user'],
      where: { id: requestId },
    });

    if (!request) {
      throw new AppError(404, 'ID de solicitação de crédito inexistente');
    }

    const analyst = await userRepository.findOne({
      relations: ['role'],
      where: { id: analystId },
    });

    if(!analyst) {
      throw new AppError(404, 'ID de usuário analista de crédito inexistente')
    }

    if(analyst.role.name !== 'ANALYST') {
      throw new AppError(403, 'A solicitação de crédito só pode ser atribuída a usuários analistas')
    }

    request.analyst = analyst

    await requestRepository.save(request)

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
              role: analyst?.role.name,
            }
          : null,
        modality: request.modality,
      },
    };
  }
}
export const assignAnalystToRequestService = new AssignAnalystToRequestService();
