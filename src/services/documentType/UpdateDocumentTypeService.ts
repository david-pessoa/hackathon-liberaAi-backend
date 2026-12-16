import { DocumentTypeDTO } from '../../dto/DocumentTypeDTO';
import { AppError } from '../../middlewares/errorHandler';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { isUUID } from '../../utils/functions';

export class UpdateDocumentTypeService {
  async execute(id: string, dados: DocumentTypeDTO) {

    if (!isUUID(id)) {
      throw new AppError(400, 'ID de tipo de documento inválido')
    }

    const documentType = await documentTypeRepository.findOne({
      where: { id },
    });

    if (!documentType) {
      throw new AppError(404, 'ID de tipo de documento inexistente')
    }

    if (!dados.name) {
      throw new AppError(400, 'Dados inválidos');
    }

    documentType.name = dados.name

    await documentTypeRepository.save(documentType)

    return documentType;
  }
}
export const updateDocumentTypeService = new UpdateDocumentTypeService();
