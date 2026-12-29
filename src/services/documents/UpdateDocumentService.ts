import { AppError } from '../../middlewares/errorHandler';
import { userRepository } from '../../repositories/UserRepository';
import { documentRepository } from '../../repositories/DocumentRepository';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { UploadDocumentDTO } from '../../dto/UploadDocumentDTO';
import { isUUID } from '../../utils/functions';
import path from 'node:path';

export class UpdateDocumentService {
  async execute(docId: string, dados: UploadDocumentDTO, loggedUserId: string) {
    if (!dados.file) {
      throw new AppError(404, 'Arquivo não encontrado');
    }

    const document = await documentRepository.findOne({
      relations: ['client', 'client.role', 'requests'],
      where: { id: docId },
    });

    if (!document) {
      throw new AppError(404, 'ID de documento inexistente');
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where: {
        id: loggedUserId,
      },
    });

    if (!loggedUser) {
      throw new AppError(500, 'ID de usuário logado não existe na base de dados');
    }

    if (document.client.id !== loggedUserId) {
      throw new AppError(403, 'Apenas o cliente possuidor do documento pode alterá-lo');
    }

    if (document.requests.length) {
      throw new AppError(409, 'Documentos vinculados a solicitações não podem ser alterados diretamente. Envie a substituição pela solicitação');
    }

    document.file = dados.file.buffer
    document.fileName = dados.file.originalname
    document.fileExtension = path.extname(dados.file.originalname).replace('.', '').toLowerCase()

    if (dados.documentTypeId) {
      if (!isUUID(dados.documentTypeId)) {
        throw new AppError(400, 'ID de tipo de documento inválido');
      }

      const documentType = await documentTypeRepository.findOne({
        where: {
          id: dados.documentTypeId,
        },
      });

      if (!documentType) {
        throw new AppError(404, 'ID de tipo de documento inexistente');
      }
      document.documentType = documentType;
    }

    await documentRepository.save(document);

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
export const updateDocumentService = new UpdateDocumentService();
