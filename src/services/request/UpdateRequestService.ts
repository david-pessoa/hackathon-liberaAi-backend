import path from 'node:path';
import { UpdateRequestDTO } from '../../dto/UpdateRequestDTO';
import { AppError } from '../../middlewares/errorHandler';
import { documentRepository } from '../../repositories/DocumentRepository';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { requestRepository } from '../../repositories/RequestRepository';
import { userRepository } from '../../repositories/UserRepository';
import { RequestRisk } from '../../types/TablesEnums';
import { getFileHash, isUUID } from '../../utils/functions';
import { Document } from '../../entities/Document';

export class UpdateRequestService {
  async execute(requestId: string, loggedUserId: string, dados: UpdateRequestDTO) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    const request = await requestRepository.findOne({
      relations: [
        'client.role',
        'analyst.role',
        'modality',
        'modality.documentTypes',
        'documents',
        'documents.documentType',
      ],
      where: { id: requestId },
    });

    if (!request) {
      throw new AppError(404, 'ID de solicitação de crédito inexistente');
    }

    if (dados.risk) {
      request.risk =
        dados.risk === 'LOW'
          ? RequestRisk.LOW
          : dados.risk === 'MEDIUM'
            ? RequestRisk.MEDIUM
            : RequestRisk.HIGH;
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

    type DocumentField = Exclude<keyof UpdateRequestDTO, 'risk'>;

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

    await requestRepository.save(request);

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

    request.documents = documents;
    await requestRepository.save(request)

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
          role: request.client.role.name,
        },
        analyst: request.analyst
          ? {
              id: request.analyst.id,
              cpf: request.analyst.cpf,
              name: request.analyst.name,
              email: request.analyst.email,
              lastAccess: request.analyst.lastAccess,
              role: request.analyst.role.name,
            }
          : null,
        modality: request.modality,
      },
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
    };
  }
}
export const updateRequestService = new UpdateRequestService();
