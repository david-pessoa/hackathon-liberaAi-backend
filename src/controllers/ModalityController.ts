import { NextFunction, Request, Response } from 'express';
import { createModalityService } from '../services/modality/CreateModalityService';
import { getModalityService } from '../services/modality/GetModalityService';
import { listModalitiesService } from '../services/modality/ListModalitiesService';
import { updateModalityService } from '../services/modality/UpdateModalityService';
import { deleteDocumentTypeService } from '../services/documentType/DeleteDocumentTypeService';
import { deleteModalityService } from '../services/modality/DeleteModalityService';

export class ModalityController {
  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const modality = await getModalityService.execute(id);

      return response.status(200).json(modality);
    } catch (error) {
      return next(error);
    }
  }

  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const modalityList = await listModalitiesService.execute();

      return response.status(200).json(modalityList);
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const modality = await createModalityService.execute(request.body);

      response.status(201).json(modality);
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const modality = await updateModalityService.execute(id, request.body);

      response.status(200).json(modality);
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const result = await deleteModalityService.execute(id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }
}

export const modalityController = new ModalityController();
