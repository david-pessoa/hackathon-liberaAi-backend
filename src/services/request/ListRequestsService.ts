import { isUUID, priceTable } from '../../utils/functions';
import { userRepository } from '../../repositories/UserRepository';
import { AppError } from '../../middlewares/errorHandler';
import { modalityRepository } from '../../repositories/ModalityRepository';
import { requestRepository } from '../../repositories/RequestRepository';
import { isRequestStatus } from '../../types/TablesEnums';

export class ListRequestsService {
  async execute(
    currentPage: number = 1,
    pageLength: number = 10,
    status: string = '',
    modalityId: string = '',
    loggedUserId: string = ''
  ) {
    // Realiza tratamento dos dados
    if (currentPage < 1) currentPage = 1;
    if (pageLength < 1) pageLength = 10;

    const statusUpper = status.trim().toUpperCase();

    let where = {};

    if (statusUpper) {
      if (!isRequestStatus(statusUpper)) {
        throw new AppError(400, 'Status de solicitação inválido');
      }

      where = {
        ...where,
        status: statusUpper,
      };
    }

    if (modalityId) {
      if (!isUUID(modalityId)) {
        throw new AppError(400, 'ID de modalidade inválido');
      }

      const modality = await modalityRepository.findOne({
        where: { id: modalityId },
      });

      if (!modality) {
        throw new AppError(404, 'ID de modalidade inexistente');
      }
      where = {
        ...where,
        modality: modality,
      };
    }

    if (loggedUserId) {
      const loggedUser = await userRepository.findOne({
        relations: ['role'],
        where: { id: loggedUserId },
      });
      if (loggedUser?.role.name === 'ANALYST' || loggedUser?.role.name === 'ADMIN') {
        where = {
          ...where,
          analyst: loggedUser,
        };
      } else {
        where = {
          ...where,
          client: loggedUser,
        };
      }
    }

    // Paginação
    let skip = (currentPage - 1) * pageLength; //OFFSET: determina a página atual através dos registros que devem ser pulados

    const [requests, registerNum] = await requestRepository.findAndCount({
      where,
      relations: [
        'client',
        'client.role',
        'analyst',
        'analyst.role',
        'modality',
        'modality.documentTypes',
        'views',
        'views.user',
      ],
      take: pageLength,
      skip,
    });

    // Calcula o total de páginas existentes
    const totalPages = Math.ceil(registerNum / pageLength);

    return {
      requests: await Promise.all(
        requests.map(async request => ({
          id: request.id,
          status: request.status,
          risk: request.risk,
          value: request.value,
          installments: request.installments,
          purpose: request.purpose,
          createdAt: request.createdAt,
          hasSeen: request?.views.some(view => view.user.id === loggedUserId) ?? false,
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
                role: request.analyst?.role.name,
              }
            : null,
          modality: request.modality,
          isAbove30perCent:
            request.modality.rate && request.installments && request.client.income
              ? priceTable(
                  request.value,
                  request.modality.rate,
                  request.installments
                ) >
                request.client.income * 0.3
              : null,
        }))
      ),
      pagination: {
        currentPage,
        totalPages,
        pageLength,
        totalItems: registerNum,
      },
    };
  }
}

export const listRequestsService = new ListRequestsService();
