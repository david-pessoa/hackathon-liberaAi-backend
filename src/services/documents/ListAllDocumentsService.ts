import { documentRepository } from '../../repositories/DocumentRepository';

export class ListAllDocumentsService {
  async execute() {
    const documentsList = await documentRepository.find({
      relations: ['client', 'client.role', 'documentType'],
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
        documentType: doc.documentType,
      };
    });
  }
}
export const listAllDocumentsService = new ListAllDocumentsService();
