import { AppError } from '../../middlewares/errorHandler';
import { documentRepository } from '../../repositories/DocumentRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID } from '../../utils/functions';

export class GetDocumentService {
  async execute(docId: string, loggedUserId: string) {
    if(!isUUID(docId)) {
      throw new AppError(400, 'ID de documento inválido')
    }

    const document = await documentRepository.findOne({
      relations: ['client', 'client.role', 'documentType'],
      where: {id: docId},
    });

    if(!document) {
      throw new AppError(404, 'ID de documento inexistente')
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where:{id: loggedUserId}
    })

    if(!loggedUser) {
      throw new AppError(500, 'ID do usuário logado não existe no banco de dados')
    }

    if(loggedUser.role.name === 'CLIENT' && document.client.id !== loggedUserId) {
      throw new AppError(403, 'Cliente não pode acessar documentos que não são seus')
    }

    return {
        id: document.id,
        fileExtension: document.fileExtension,
        fileName: document.fileName,
        filePath: `/api/documents/file/${document.id}`,
        client: {
          id: document.client.id,
          cpf: document.client.cpf,
          name: document.client.name,
          email: document.client.email,
          phone: document.client.phone,
          lastAccess: document.client.lastAccess,
          image: document.client.image ? `/api/users/${document.client.id}/image` : null,
          role: document.client.role.name,
        },
        documentType: document.documentType,
      };
   
  }
}
export const getDocumentService = new GetDocumentService();
