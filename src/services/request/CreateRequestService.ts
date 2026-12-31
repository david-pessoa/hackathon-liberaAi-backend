import { CreateRequestDTO } from '../../dto/CreateRequestDTO';
import { AppError } from '../../middlewares/errorHandler';
import { documentRepository } from '../../repositories/DocumentRepository';
import { Document } from '../../entities/Document';
import { modalityRepository } from '../../repositories/ModalityRepository';
import { requestRepository } from '../../repositories/RequestRepository';
import { userRepository } from '../../repositories/UserRepository';
import { RequestRisk } from '../../types/TablesEnums';
import { getFileHash, isUUID } from '../../utils/functions';
import path from 'node:path';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';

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

    const installments = dados.installments;
    if (installments != null) {
      const allowed = modality.installmentOptions?.length
        ? modality.installmentOptions.includes(installments)
        : modality.numberOfInstallments != null &&
          installments >= 1 && installments <= modality.numberOfInstallments;
      if (!Number.isInteger(installments) || !allowed) {
        throw new AppError(400, 'Quantidade de parcelas inválida para esta modalidade');
      }
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role', 'documents', 'documents.documentType'],
      where: { id: loggedUserId },
    });

    if (!loggedUser) {
      throw new AppError(500, 'Não foi possível obter os dados do usuário autenticado');
    }

    let documents: Document[] = [];
    const previousUploadedDocuments = loggedUser.documents;
    // console.log('Uploaded:', previousUploadedDocuments);
    type DocumentField = Exclude<
      keyof CreateRequestDTO,
      'value' | 'modalityId' | 'purpose' | 'risk' | 'installments'
    >;

    let docTypesSent: DocumentField[] = [];

    if (dados.identityDocument) {
      docTypesSent.push('identityDocument');
    }
    if (dados.lastProofOfIncome) {
      docTypesSent.push('lastProofOfIncome');
    }
    if (dados.penultimateProofOfIncome) {
      docTypesSent.push('penultimateProofOfIncome');
    }
    if (dados.thirdToLastProofOfIncome) {
      docTypesSent.push('thirdToLastProofOfIncome');
    }
    if (dados.proofOfAddress) {
      docTypesSent.push('proofOfAddress');
    }
    if (dados.bankStatement) {
      docTypesSent.push('bankStatement');
    }
    if (dados.authorizationForEnrollment) {
      docTypesSent.push('authorizationForEnrollment');
    }
    if (dados.vehiclePurchaseProposalOrPriceQuote) {
      docTypesSent.push('vehiclePurchaseProposalOrPriceQuote');
    }
    if (dados.vehicleDocument) {
      docTypesSent.push('vehicleDocument');
    }
    if (dados.upToDatePropertyRegistrationRecord) {
      docTypesSent.push('upToDatePropertyRegistrationRecord');
    }
    if (dados.currentIPTUPayment) {
      docTypesSent.push('currentIPTUPayment');
    }
    let remainingDocTypes = Array.from(docTypesSent);
    for (const document of previousUploadedDocuments) {
      for (const docType of docTypesSent) {
        if (dados[docType] && document.documentType.fieldName === docType) {
          if (getFileHash(dados[docType].buffer) === getFileHash(document.file)) {
            documents.push(document);
          } else {
            const documentType = await documentTypeRepository.findOne({
              where: {
                fieldName: docType,
              },
            });

            if (!documentType) {
              throw new AppError(
                500,
                'Erro interno, tipo de documento não existente no banco de dados'
              );
            }

            const newDocument = documentRepository.create({
              file: dados[docType].buffer,
              fileName: dados[docType].originalname,
              fileExtension: path
                .extname(dados[docType].originalname)
                .replace('.', '')
                .toLowerCase(),
              client: loggedUser,
              documentType,
            });

            await documentRepository.save(newDocument);
            documents.push(newDocument);
          }
          remainingDocTypes = remainingDocTypes.filter(docTypeParam => docTypeParam !== docType);
        }
      }
    }

    for (const remainingDocType of remainingDocTypes) {
      if (dados[remainingDocType]) {
        const documentType = await documentTypeRepository.findOne({
          where: {
            fieldName: remainingDocType,
          },
        });

        if (!documentType) {
          throw new AppError(
            500,
            'Erro interno, tipo de documento não existente no banco de dados'
          );
        }

        const newDocument = documentRepository.create({
          file: dados[remainingDocType].buffer,
          fileName: dados[remainingDocType].originalname,
          fileExtension: path
            .extname(dados[remainingDocType].originalname)
            .replace('.', '')
            .toLowerCase(),
          client: loggedUser,
          documentType,
        });

        await documentRepository.save(newDocument);
        documents.push(newDocument);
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
      installments: installments ?? null,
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
        installments: request.installments,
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
