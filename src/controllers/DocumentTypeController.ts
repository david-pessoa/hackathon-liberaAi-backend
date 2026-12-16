import { NextFunction, Request, Response } from 'express';
import { createDocumentTypeService } from '../services/documentType/CreateDocumentTypeService';
import { listDocumentTypesService } from '../services/documentType/ListDocumentTypesService';

export class DocumentTypeController {
  // async getById(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const id = String(request.params.id);
  //     const usuario = await getUserService.execute(id);

  //     return response.status(200).json(usuario);
  //   } catch (error) {
  //     return next(error);
  //   }
  // }

  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const usuarios = await listDocumentTypesService.execute();

      return response.status(200).json(usuarios);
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

  // async update(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const id = String(request.params.id);
  //     const usuarioLogado = request.user;
  //     const usuario = await updateUserService.execute(
  //       id,
  //       {
  //         ...request.body,
  //         image: request.file?.buffer,
  //       },
  //       usuarioLogado
  //     );

  //     response.status(200).json(usuario);
  //   } catch (error) {
  //     next(error);
  //   }
  // }

  // async delete(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const id = String(request.params.id);
  //     const result = await deleteUserService.execute(id);

  //     return response.status(200).json(result);
  //   } catch (error) {
  //     return next(error);
  //   }
  // }
}

export const documentTypeController = new DocumentTypeController();
