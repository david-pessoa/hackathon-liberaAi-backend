import { NextFunction, Request, Response } from 'express';
import { createRequestService } from '../services/request/CreateRequestService';
import { getRequestService } from '../services/request/GetRequestService';

export class RequestController {
  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const docType = await getRequestService.execute(id);

      return response.status(200).json(docType);
    } catch (error) {
      return next(error);
    }
  }

  // async list(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const docTypeList = await listDocumentTypesService.execute();

  //     return response.status(200).json(docTypeList);
  //   } catch (error) {
  //     return next(error);
  //   }
  // }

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
