import path from 'node:path';
import { UpdateRequestDTO } from '../../dto/UpdateRequestDTO';
import { AppError } from '../../middlewares/errorHandler';
import { requestRepository } from '../../repositories/RequestRepository';
import { RequestRisk, RequestStatus } from '../../types/TablesEnums';
import { isUUID } from '../../utils/functions';
import { Document } from '../../entities/Document';
import { DocumentType } from '../../entities/DocumentType';
import { Request as CreditRequest } from '../../entities/Request';

const documentFields: Exclude<keyof UpdateRequestDTO, 'risk'>[] = [
  'identityDocument',
  'lastProofOfIncome',
  'penultimateProofOfIncome',
  'thirdToLastProofOfIncome',
  'proofOfAddress',
  'bankStatement',
  'authorizationForEnrollment',
  'vehiclePurchaseProposalOrPriceQuote',
  'vehicleDocument',
  'upToDatePropertyRegistrationRecord',
  'currentIPTUPayment',
];

export class UpdateRequestService {
  async execute(requestId: string, loggedUserId: string, dados: UpdateRequestDTO) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    return requestRepository.manager.transaction(async manager => {
      const requests = manager.getRepository(CreditRequest);
      const uploadedDocuments = manager.getRepository(Document);
      const documentTypes = manager.getRepository(DocumentType);

      // Serialize uploads for the same request before reading its current attachments.
      const lockedRequest = await requests.findOne({
        where: { id: requestId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!lockedRequest) {
        throw new AppError(404, 'ID de solicitação de crédito inexistente');
      }

      const request = await requests.findOneOrFail({
        relations: [
          'client.role',
          'analyst.role',
          'modality.documentTypes',
          'documents.documentType',
        ],
        where: { id: requestId },
      });

      if (request.client.id !== loggedUserId) {
        throw new AppError(403, 'Apenas o cliente que realizou a solicitação pode alterá-la');
      }

      const editableStatuses = [
        RequestStatus.REQUESTED,
        RequestStatus.UNDER_ANALYSIS,
        RequestStatus.PENDING_DOCUMENTATION,
      ];

      if (!editableStatuses.includes(request.status)) {
        throw new AppError(403, 'Não é possível alterar os documentos de uma solicitação aprovada ou encerrada');
      }

      let documents = [...request.documents];

      for (const fieldName of documentFields) {
        const file = dados[fieldName];
        if (!file) continue;

        let document = documents.find(current =>
          current.documentType.fieldName === fieldName && current.file.equals(file.buffer)
        );

        if (!document) {
          const documentType = await documentTypes.findOne({ where: { fieldName } });

          if (!documentType) {
            throw new AppError(500, 'Erro interno, tipo de documento não existente no banco de dados');
          }

          document = await uploadedDocuments.save(uploadedDocuments.create({
            file: file.buffer,
            fileName: file.originalname,
            fileExtension: path.extname(file.originalname).replace('.', '').toLowerCase(),
            client: request.client,
            documentType,
          }));
        }

        // Replace only this request's link; other requests may still use the old file.
        documents = documents.filter(current => current.documentType.fieldName !== fieldName);
        documents.push(document);
      }

      if (dados.risk) {
        request.risk = dados.risk === 'LOW'
          ? RequestRisk.LOW
          : dados.risk === 'MEDIUM'
            ? RequestRisk.MEDIUM
            : RequestRisk.HIGH;
      }

      request.documents = documents;
      await requests.save(request);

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
        documents: documents.map(document => ({
          id: document.id,
          documentType: document.documentType,
          filePath: `/api/documents/file/${document.id}`,
          fileName: document.fileName,
          fileExtension: document.fileExtension,
        })),
      };
    });
  }
}
export const updateRequestService = new UpdateRequestService();
