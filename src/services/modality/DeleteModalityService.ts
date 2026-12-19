import { AppError } from '../../middlewares/errorHandler';
import { modalityRepository } from '../../repositories/ModalityRepository';
import { isUUID } from '../../utils/functions';

export class DeleteModalityService {
  async execute(id: string) {

    if (!isUUID(id)) {
      throw new AppError(400, 'ID de modalidade inválido')
    }

    const modality = await modalityRepository.findOne({
      where: { id },
    });

    if (!modality) {
      throw new AppError(404, 'ID de modalidade inexistente')
    }

    modalityRepository.remove(modality)

    return {
      message: 'Modalidade deletada com sucesso'
    };
  }
}
export const deleteModalityService = new DeleteModalityService();
