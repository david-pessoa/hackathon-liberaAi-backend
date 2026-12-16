import { AppError } from '../../middlewares/errorHandler';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { isUUID } from '../../utils/functions';

export class GetDocumentTypeService {
  async execute(id: string) {

    if (!isUUID(id)) {
      throw new AppError(400, 'ID de tipo de documento inválido')
    }

    const documentType = await documentTypeRepository.findOne({
      where: { id },
    });

    if (!documentType) {
      throw new AppError(404, 'ID de tipo de documento inexistente')
    }

    return documentType;
  }
}
export const getDocumentTypeService = new GetDocumentTypeService();
