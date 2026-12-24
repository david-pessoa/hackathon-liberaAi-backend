import { AppError } from '../../middlewares/errorHandler';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { requestRepository } from '../../repositories/RequestRepository';
import { requestViewRepository } from '../../repositories/RequestViewRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID, priceTable } from '../../utils/functions';

export class GetRequestService {
  async execute(requestId: string, loggedUserId: string) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    const request = await requestRepository.findOne({
      relations: [
        'client',
        'client.role',
        'analyst',
        'analyst.role',
        'modality',
        'documents',
        'documents.documentType',
      ],
      where: { id: requestId },
    });

    if (!request) {
      throw new AppError(404, 'ID de solicitação de crédito inexistente');
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where: { id: loggedUserId },
    });

    if (!loggedUser) {
      throw new AppError(
        500,
        'ID do usuário logado fornecido na requisição não existe na base de dados'
      );
    }

    if (loggedUser.role.name === 'CLIENT' && loggedUser.id !== request.client.id) {
      throw new AppError(
        403,
        'Cliente não possui permissão para acessar esta solicitação de crédito'
      );
    }

    const hasAlreadySeen = await requestViewRepository.findOne({
      where: {
        request: { id: request.id },
        user: { id: loggedUserId },
      },
    });

    if (!hasAlreadySeen) {
      const firstView = requestViewRepository.create({
        request,
        user: loggedUser,
      });

      await requestViewRepository.save(firstView);
    }

    let isAbove30perCent = false;

    if (request.modality.rate && request.modality.numberOfInstallments && request.client.income) {
      const pmt = priceTable(
        request.value,
        request.modality.rate,
        request.modality.numberOfInstallments
      );
      if (pmt > request.client.income * 0.3) {
        isAbove30perCent = true;
      }
    }

    return {
      request: {
        id: request.id,
        status: request.status,
        risk: request.risk,
        value: request.value,
        purpose: request.purpose,
        hasSeen: true,
        client: {
          id: request.client.id,
          cpf: request.client.cpf,
          name: request.client.name,
          email: request.client.email,
          phone: request.client.phone,
          income: request.client.income,
          lastAccess: request.client.lastAccess,
          image: request.client.image ? `/api/users/${request.client.id}/image` : null,
          role: request.client.role.name,
        },
        analyst: request.analyst
          ? {
              id: request.analyst.id,
              cpf: request.analyst.cpf,
              name: request.analyst.name,
              email: request.analyst.email,
              phone: request.analyst.phone,
              image: request.analyst.image ? `/api/users/${request.analyst.id}/image` : null,
              role: request.analyst.role.name,
            }
          : null,
        modality: request.modality,
        isAbove30perCent,
        documents: await Promise.all(
          request.documents.map(async document => {
            const documentType = await documentTypeRepository.findOne({
              where: { id: document.documentType.id },
            });

            return {
              id: document.id,
              documentType,
              filePath: `/api/documents/file/${document.id}`,
              fileName: document.fileName,
              fileExtension: document.fileExtension,
            };
          })
        ),
      },
    };
  }
}
export const getRequestService = new GetRequestService();
