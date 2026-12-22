import { NextFunction, Request, Response } from 'express';
import { UploadedUserDocument } from '../dto/CreateUserDTO';
import { uploadDocumentService } from '../services/documents/UploadDocumentService';
import { listUserDocumentsService } from '../services/documents/ListUserDocumentsService';
import { listAllDocumentsService } from '../services/documents/ListAllDocumentsService';
import { getDocumentService } from '../services/documents/GetDocumentService';
import { updateDocumentService } from '../services/documents/UpdateDocumentService';
import { deleteDocumentService } from '../services/documents/DeleteDocumentService';
import { getDocumentFileService } from '../services/documents/GetDocumentFileService';

export class DocumentController {
  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const docId = String(request.params.id);
      const document = await getDocumentService.execute(docId, request.user.id);

      return response.status(200).json(document);
    } catch (error) {
      return next(error);
    }
  }

  async listUserDocuments(request: Request, response: Response, next: NextFunction) {
    try {
      const userDocumentsList = await listUserDocumentsService.execute(request.user.id);

      return response.status(200).json(userDocumentsList);
    } catch (error) {
      return next(error);
    }
  }

  async listAll(request: Request, response: Response, next: NextFunction) {
    try {
      const allDocuments = await listAllDocumentsService.execute();

      return response.status(200).json(allDocuments);
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const files = request.files as
        | {
            [fieldname: string]: Express.Multer.File[];
          }
        | undefined;
      const getFile = (fieldname: string): UploadedUserDocument | null => {
        const file = files?.[fieldname]?.[0];
        return file ? { buffer: file.buffer, originalname: file.originalname } : null;
      };

      const uploadedFile = await uploadDocumentService.execute(
        {
          ...request.body,
          file: getFile('file'),
        },
        request.user.id
      );

      response.status(201).json(uploadedFile);
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const files = request.files as
        | {
            [fieldname: string]: Express.Multer.File[];
          }
        | undefined;
      const getFile = (fieldname: string): UploadedUserDocument | null => {
        const file = files?.[fieldname]?.[0];
        return file ? { buffer: file.buffer, originalname: file.originalname } : null;
      };

      const docId = String(request.params.id);
      const document = await updateDocumentService.execute(
        docId,
        { ...request.body, file: getFile('file') },
        request.user.id
      );

      response.status(200).json(document);
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const result = await deleteDocumentService.execute(id, request.user.id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getDocumentFile(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const { file, fileExtension } = await getDocumentFileService.execute(id);

      const mimeTypes: Record<string, string> = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        pdf: 'application/pdf',
        csv: 'text/csv'
      };

      const mimeType = mimeTypes[fileExtension];

      if (!mimeType) {
        return response.status(415).json({
          message: 'Formato de arquivo não suportado',
        });
      }

      response.type(mimeType);
      return response.send(file);
    } catch (error) {
      return next(error);
    }
    }
}

export const documentController = new DocumentController();
