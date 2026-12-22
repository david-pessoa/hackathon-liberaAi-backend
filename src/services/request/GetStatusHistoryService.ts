import { AppError } from '../../middlewares/errorHandler';
import { statusHistoryRepository } from '../../repositories/StatusHistoryRepository';
import { isUUID } from '../../utils/functions';

export class GetStatusHistoryService {
  async execute(id: string) {
    if (!isUUID(id)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    const requestStatusHistory = await statusHistoryRepository.find({
      relations: ['changedBy', 'changedBy.role'],
      where: {
        request: {
          id,
        },
      },
      order: {
        createdAt: 'DESC'
      }
    });

    if (!requestStatusHistory) {
      throw new AppError(404, 'ID de solicitação de crédito inexistente');
    }

    return requestStatusHistory.map(history => {
      return {
        id: history.id,
        createdAt: history.createdAt,
        observation: history.observation,
        previousStatus: history.previousStatus,
        newStatus: history.newStatus,
        changedBy: {
          id: history.changedBy.id,
          cpf: history.changedBy.cpf,
          name: history.changedBy.name,
          email: history.changedBy.email,
          role: history.changedBy.role.name
        }
      }
    })
  }
}
export const getStatusHistoryService = new GetStatusHistoryService();
