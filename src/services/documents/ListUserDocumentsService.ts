import { AppError } from '../../middlewares/errorHandler';
import { documentRepository } from '../../repositories/DocumentRepository';
import { userRepository } from '../../repositories/UserRepository';

export class ListUserDocumentsService {
  async execute(loggedUserId: string) {
    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where: {
        id: loggedUserId,
      },
    });

    if (!loggedUser) {
      throw new AppError(500, 'ID de usuário logado não existe na base de dados');
    }

    const documentsList = await documentRepository.find({
      relations: ['client', 'client.role', 'documentType'],
      where: { client: loggedUser },
      order: {
        fileName: 'ASC',
      },
    });

    return documentsList.map(doc => {
      return {
        id: doc.id,
        fileExtension: doc.fileExtension,
        fileName: doc.fileName,
        filePath: `/api/documents/file/${doc.id}`,
        client: {
          id: doc.client.id,
          cpf: doc.client.cpf,
          name: doc.client.name,
          email: doc.client.email,
          phone: doc.client.phone,
          lastAccess: doc.client.lastAccess,
          image: doc.client.image ? `/api/users/${doc.client.id}/image` : null,
          role: doc.client.role.name,
        },
        documentType: doc.documentType
      };
    });
  }
}
export const listUserDocumentsService = new ListUserDocumentsService();
