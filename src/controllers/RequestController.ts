import { NextFunction, Request, Response } from 'express';
import { createRequestService } from '../services/request/CreateRequestService';
import { getRequestService } from '../services/request/GetRequestService';
import { listRequestsService } from '../services/request/ListRequestsService';

export class RequestController {
  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const result = await getRequestService.execute(id);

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
      if(myRequests === 'true') {
        loggedUserId = request.user.id
      }

      const requestsList = await listRequestsService.execute(currentPage, pageLength, status, modalityId, loggedUserId);

      return response.status(200).json(requestsList);
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const userId = request.user.id;
      const files = (request.files as Express.Multer.File[] | undefined) ?? [];
      const rawDocumentIds = request.body.documentIds ?? request.body['documentIds[]'];

      let documentIds: string[] | undefined;
      if (rawDocumentIds !== undefined) {
        if (Array.isArray(rawDocumentIds)) {
          documentIds = rawDocumentIds
            .flatMap(value => String(value).split(','))
            .map(value => value.trim())
            .filter(Boolean);
        } else if (typeof rawDocumentIds === 'string' && rawDocumentIds.trim().startsWith('[')) {
          documentIds = JSON.parse(rawDocumentIds)
            .flatMap((value: unknown) => String(value).split(','))
            .map((value: string) => value.trim())
            .filter(Boolean);
        } else {
          documentIds = String(rawDocumentIds)
            .split(',')
            .map(value => value.trim())
            .filter(Boolean);
        }
      }

      const creditRequest = await createRequestService.execute(userId, {
        ...request.body,
        value: Number(request.body.value),
        documents: files.map(file => ({
          buffer: file.buffer,
          originalname: file.originalname,
        })),
        documentIds,
      });

      response.status(201).json(creditRequest);
    } catch (error) {
      next(error);
    }
  }

  // async update(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const id = String(request.params.id);
  //     const usuario = await updateDocumentTypeService.execute(id, request.body);

  //     response.status(200).json(usuario);
  //   } catch (error) {
  //     next(error);
  //   }
  // }

  // async delete(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const id = String(request.params.id);
  //     const result = await deleteDocumentTypeService.execute(id);

  //     return response.status(200).json(result);
  //   } catch (error) {
  //     return next(error);
  //   }
  // }
}

export const requestController = new RequestController();
