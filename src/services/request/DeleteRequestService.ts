import { AppError } from '../../middlewares/errorHandler';
import { requestRepository } from '../../repositories/RequestRepository';
import { isUUID } from '../../utils/functions';

export class DeleteRequestService {
  async execute(id: string) {

    if (!isUUID(id)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido')
    }

    const request = await requestRepository.findOne({
      where: { id },
    });

    if (!request) {
      throw new AppError(404, 'ID de solicitação de crédito inexistente')
    }

    requestRepository.remove(request)

    return {
      message: 'Solicitação de crédito deletado com sucesso'
    };
  }
}
export const deleteRequestService = new DeleteRequestService();
