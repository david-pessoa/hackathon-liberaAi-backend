import { AppError } from '../../middlewares/errorHandler';
import { documentRepository } from '../../repositories/DocumentRepository';
import { isUUID } from '../../utils/functions';

export class DeleteDocumentService {
  async execute(docId: string, loggedUserId: string) {
    if (!isUUID(docId)) {
      throw new AppError(400, 'ID de documento inválido');
    }

    const document = await documentRepository.findOne({
      relations: ['client'],
      where: { id: docId },
    });

    if (!document) {
      throw new AppError(404, 'ID de de documento inexistente');
    }

    if (document.client.id !== loggedUserId) {
      throw new AppError(403, 'Apenas o cliente possuidor do documento pode removê-lo');
    }

    documentRepository.remove(document);

    return {
      message: 'Documento deletado com sucesso',
    };
  }
}
export const deleteDocumentService = new DeleteDocumentService();
