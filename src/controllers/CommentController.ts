import { NextFunction, Request, Response } from 'express';

export class CommentController {
  // async getById(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const id = String(request.params.id);
  //     const docType = await getDocumentTypeService.execute(id);

  //     return response.status(200).json(docType);
  //   } catch (error) {
  //     return next(error);
  //   }
  // }

  // async list(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const docTypeList = await listDocumentTypesService.execute();

  //     return response.status(200).json(docTypeList);
  //   } catch (error) {
  //     return next(error);
  //   }
  // }

  // async create(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const comment = await createCommentService.execute(request.body);

  //     response.status(201).json(comment);
  //   } catch (error) {
  //     next(error);
  //   }
  // }

  // async update(request: Request, response: Response, next: NextFunction) {
  //   try {
  //     const id = String(request.params.id);
  //     const docType = await updateDocumentTypeService.execute(id, request.body);

  //     response.status(200).json(docType);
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

export const commentController = new CommentController();
