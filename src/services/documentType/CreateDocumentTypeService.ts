import { DocumentTypeDTO } from '../../dto/DocumentTypeDTO';
import { AppError } from '../../middlewares/errorHandler';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';

export class CreateDocumentTypeService {
  async execute(dados: DocumentTypeDTO) {
    if (!dados.name) {
      throw new AppError(400, 'Dados inválidos');
    }

    const documentType = documentTypeRepository.create({
      name: dados.name,
    });

    await documentTypeRepository.save(documentType);

    return documentType;
  }
}
export const createDocumentTypeService = new CreateDocumentTypeService();
