import { NextFunction, Request, Response } from 'express';
import { createDocumentTypeService } from '../services/documentType/CreateDocumentTypeService';
import { listDocumentTypesService } from '../services/documentType/ListDocumentTypesService';
import { getDocumentTypeService } from '../services/documentType/GetDocumentTypeService';
import { updateDocumentTypeService } from '../services/documentType/UpdateDocumentTypeService';
import { deleteDocumentTypeService } from '../services/documentType/DeleteDocumentTypeService';

export class DocumentTypeController {
  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const docType = await getDocumentTypeService.execute(id);

      return response.status(200).json(docType);
    } catch (error) {
      return next(error);
    }
  }

  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const docTypeList = await listDocumentTypesService.execute();

      return response.status(200).json(docTypeList);
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const docType = await createDocumentTypeService.execute(request.body);

      response.status(201).json(docType);
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const docType = await updateDocumentTypeService.execute(id, request.body);

      response.status(200).json(docType);
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const result = await deleteDocumentTypeService.execute(id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }
}

export const documentTypeController = new DocumentTypeController();
