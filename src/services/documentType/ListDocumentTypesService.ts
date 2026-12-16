import { AppError } from '../../middlewares/errorHandler';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';

export class ListDocumentTypesService {
  async execute() {
    const documentTypes = await documentTypeRepository.find({
      order: {
        name: 'ASC',
      },
    });

    return documentTypes;
  }
}
export const listDocumentTypesService = new ListDocumentTypesService();
