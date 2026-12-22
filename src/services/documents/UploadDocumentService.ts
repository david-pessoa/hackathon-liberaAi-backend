import { AppError } from '../../middlewares/errorHandler';
import { userRepository } from '../../repositories/UserRepository';
import { documentRepository } from '../../repositories/DocumentRepository';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { UploadDocumentDTO } from '../../dto/UploadDocumentDTO';
import path from 'node:path';
import { isUUID } from '../../utils/functions';

export class UploadDocumentService {
  async execute(dados: UploadDocumentDTO, loggedUserId: string) {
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

    if (!dados.file) {
      throw new AppError(404, 'Arquivo não encontrado');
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

    const uploadedDocument = documentRepository.create({
      file: dados.file.buffer,
      fileName: dados.file.originalname,
      fileExtension: path.extname(dados.file.originalname).replace('.', '').toLowerCase(),
      client: loggedUser,
      documentType,
    });

    await documentRepository.save(uploadedDocument);

    return {
      id: uploadedDocument.id,
      fileExtension: uploadedDocument.fileExtension,
      fileName: uploadedDocument.fileName,
      filePath: `/api/documents/file/${uploadedDocument.id}`,
      client: {
        id: loggedUser.id,
        cpf: loggedUser.cpf,
        name: loggedUser.name,
        email: loggedUser.email,
        phone: loggedUser.phone,
        lastAccess: loggedUser.lastAccess,
        image: loggedUser.image ? `/api/users/${loggedUser.id}/image` : null,
        role: loggedUser.role.name,
      },
      documentType,
    };
  }
}
export const uploadDocumentService = new UploadDocumentService();
