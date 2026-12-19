import { AppError } from '../../middlewares/errorHandler';
import { modalityRepository } from '../../repositories/ModalityRepository';
import { isUUID } from '../../utils/functions';

export class GetModalityService {
  async execute(id: string) {

    if (!isUUID(id)) {
      throw new AppError(400, 'ID de modalidade inválido')
    }

    const modality = await modalityRepository.findOne({
      relations: ['documentTypes'],
      where: { id },
    });

    if (!modality) {
      throw new AppError(404, 'ID de modalidade inexistente')
    }

    return modality;
  }
}
export const getModalityService = new GetModalityService();
