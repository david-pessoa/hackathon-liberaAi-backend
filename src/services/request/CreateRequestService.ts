import { CreateRequestDTO } from '../../dto/CreateRequestDTO';
import { AppError } from '../../middlewares/errorHandler';
import { documentRepository } from '../../repositories/DocumentRepository';
import { Document } from '../../entities/Document';
import { modalityRepository } from '../../repositories/ModalityRepository';
import { requestRepository } from '../../repositories/RequestRepository';
import { userRepository } from '../../repositories/UserRepository';
import { RequestRisk } from '../../types/TablesEnums';
import { isUUID } from '../../utils/functions';
import { In } from 'typeorm';

export class CreateRequestService {
  async execute(loggedUserId: string, dados: CreateRequestDTO) {
    if (!dados.value) {
      throw new AppError(400, 'Valor solicitado inválido');
    }

    if (!isUUID(dados.modalityId)) {
      throw new AppError(400, 'ID de modalidade inválido');
    }

    const modality = await modalityRepository.findOne({
      where: { id: dados.modalityId },
    });

    if (!modality) {
      throw new AppError(404, 'Modalidade inexistente');
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where: { id: loggedUserId },
    });

    if (!loggedUser) {
      throw new AppError(500, 'Não foi possível obter os dados do usuário autenticado');
    }

    let documents: Document[] = [];

    const documentIdsList = dados.documentIds;

    if (documentIdsList?.length) {
      documents = await documentRepository.find({
        where: {
          id: In(documentIdsList),
          client: { id: loggedUserId },
        },
      });

      if (documents.length !== new Set(documentIdsList).size) {
        throw new AppError(
          404,
          'Um ou mais documentos não foram encontrados ou não pertencem ao usuário'
        );
      }
    }

    const request = requestRepository.create({
      risk:
        dados.risk === 'LOW' || dados.risk == undefined
          ? RequestRisk.LOW
          : dados.risk === 'MEDIUM'
            ? RequestRisk.MEDIUM
            : RequestRisk.HIGH,
      purpose: dados.purpose ?? null,
      modality,
      value: dados.value,
      client: loggedUser,
      documents,
    });

    await requestRepository.save(request);

    return {
      request: {
        id: request.id,
        status: request.status,
        risk: request.risk,
        value: request.value,
        purpose: request.purpose,
        createdAt: request.createdAt,
        client: {
          id: request.client.id,
          cpf: request.client.cpf,
          name: request.client.name,
          email: request.client.email,
          phone: request.client.phone,
          income: request.client.income,
          lastAccess: request.client.lastAccess,
          image: request.client.image ? `/api/users/${request.client.id}/image` : null,
          role: loggedUser.role.name,
        },
        analyst: null,
        modality: request.modality,
      },
    };
  }
}
export const createRequestService = new CreateRequestService();
