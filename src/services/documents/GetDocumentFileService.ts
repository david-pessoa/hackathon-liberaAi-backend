import { AppError } from '../../middlewares/errorHandler';
import { documentRepository } from '../../repositories/DocumentRepository';
import { isUUID } from '../../utils/functions';

export class GetDocumentFileService {
  async execute(id: string) {

    if (!isUUID(id)) {
      throw new AppError(400, 'ID de documento inválido');
    }

    const document = await documentRepository.findOne({
      where: { id },
    });

    if (!document) {
      throw new AppError(404, 'Arquivo não encontrado');
    }

    return {
      file: document.file,
      fileExtension: document.fileExtension.toLowerCase(),
    };
  }
}

export const getDocumentFileService = new GetDocumentFileService();
