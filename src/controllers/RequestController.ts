import { NextFunction, Request, Response } from 'express';
import { createRequestService } from '../services/request/CreateRequestService';
import { getRequestService } from '../services/request/GetRequestService';
import { listRequestsService } from '../services/request/ListRequestsService';
import { UploadedUserDocument } from '../dto/CreateUserDTO';
import { updateRequestService } from '../services/request/UpdateRequestService';
import { deleteRequestService } from '../services/request/DeleteRequestService';
import { assignAnalystToRequestService } from '../services/request/AssignAnalystToRequestService';
import { changeRequestStatusService } from '../services/request/ChangeRequestStatusService';
import { getStatusHistoryService } from '../services/request/GetStatusHistoryService';
import { getDashboardService } from '../services/request/GetDashboardService';
import { reviewRequestDocumentService } from '../services/request/ReviewRequestDocumentService';

export class RequestController {
  async reviewDocument(request: Request, response: Response, next: NextFunction) {
    try {
      const result = await reviewRequestDocumentService.execute(
        String(request.params.id), String(request.params.documentId), request.user.id, request.body
      );
      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const requestId = String(request.params.id);
      const result = await getRequestService.execute(requestId, request.user.id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const status = String(request.query.status ?? '');
      const modalityId = String(request.query.modalityId ?? '');
      const myRequests = String(request.query.myRequests ?? '');
      const currentPage = Number(request.query.page ?? 1);
      const pageLength = Number(request.query.limit ?? 0);

      // Se o usuário não passar o parâmetro myRequests (para exibir somente suas solicitações),
      // o seu userId não será passado para o método execute() de ListRequestService
      let loggedUserId;
      if (myRequests === 'true') {
        loggedUserId = request.user.id;
      }

      const requestsList = await listRequestsService.execute(
        currentPage,
        pageLength,
        status,
        modalityId,
        loggedUserId
      );

      return response.status(200).json(requestsList);
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const userId = request.user.id;
      const files = request.files as
        | {
            [fieldname: string]: Express.Multer.File[];
          }
        | undefined;
      const getFile = (fieldname: string): UploadedUserDocument | null => {
        const file = files?.[fieldname]?.[0];
        return file ? { buffer: file.buffer, originalname: file.originalname } : null;
      };

      const creditRequest = await createRequestService.execute(userId, {
        ...request.body,
        value: Number(request.body.value),
        installments: request.body.installments == null || request.body.installments === ''
          ? null
          : Number(request.body.installments),
        identityDocument: getFile('identityDocument'),
        lastProofOfIncome: getFile('lastProofOfIncome'),
        penultimateProofOfIncome: getFile('penultimateProofOfIncome'),
        thirdToLastProofOfIncome: getFile('thirdToLastProofOfIncome'),
        proofOfAddress: getFile('proofOfAddress'),
        bankStatement: getFile('bankStatement'),
        authorizationForEnrollment: getFile('authorizationForEnrollment'),
        vehiclePurchaseProposalOrPriceQuote: getFile('vehiclePurchaseProposalOrPriceQuote'),
        vehicleDocument: getFile('vehicleDocument'),
        upToDatePropertyRegistrationRecord: getFile('upToDatePropertyRegistrationRecord'),
        currentIPTUPayment: getFile('currentIPTUPayment'),
      });

      response.status(201).json(creditRequest);
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const files = request.files as
        | {
            [fieldname: string]: Express.Multer.File[];
          }
        | undefined;
      const getFile = (fieldname: string): UploadedUserDocument | null => {
        const file = files?.[fieldname]?.[0];
        return file ? { buffer: file.buffer, originalname: file.originalname } : null;
      };

      const updatedRequest = await updateRequestService.execute(id, request.user.id, {
        ...request.body,
        identityDocument: getFile('identityDocument'),
        lastProofOfIncome: getFile('lastProofOfIncome'),
        penultimateProofOfIncome: getFile('penultimateProofOfIncome'),
        thirdToLastProofOfIncome: getFile('thirdToLastProofOfIncome'),
        proofOfAddress: getFile('proofOfAddress'),
        bankStatement: getFile('bankStatement'),
        authorizationForEnrollment: getFile('authorizationForEnrollment'),
        vehiclePurchaseProposalOrPriceQuote: getFile('vehiclePurchaseProposalOrPriceQuote'),
        vehicleDocument: getFile('vehicleDocument'),
        upToDatePropertyRegistrationRecord: getFile('upToDatePropertyRegistrationRecord'),
        currentIPTUPayment: getFile('currentIPTUPayment'),
      });

      response.status(200).json(updatedRequest);
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const result = await deleteRequestService.execute(id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async assignAnalystById(request: Request, response: Response, next: NextFunction) {
    try {
      const requestId = String(request.params.id);
      const result = await assignAnalystToRequestService.execute(requestId, request.body.analystId, request.user.id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async changeRequestStatusById(request: Request, response: Response, next: NextFunction) {
    try {
      const requestId = String(request.params.id);
      const result = await changeRequestStatusService.execute(requestId, request.user.id, request.body);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getRequestStatusHistoryById(request: Request, response: Response, next: NextFunction) {
    try {
      const requestId = String(request.params.id);
      const statusHistory = await getStatusHistoryService.execute(requestId);

      return response.status(200).json(statusHistory);
    } catch (error) {
      return next(error);
    }
  }

  async getDashboard(request: Request, response: Response, next: NextFunction) {
    try {
      const dashboardData = await getDashboardService.execute();

      return response.status(200).json(dashboardData);
    } catch (error) {
      return next(error);
    }
  }
}

export const requestController = new RequestController();
