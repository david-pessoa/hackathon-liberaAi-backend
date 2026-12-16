import { NextFunction, Request, Response } from 'express';
import { getUserImageService } from '../services/users/GetUserImageService';
import { getImageMimeType } from '../services/imageMimeType';
import { getUserService } from '../services/users/GetUserService';
import { listUsersService } from '../services/users/ListUsersService';
import { createUserService } from '../services/users/CreateUserService';
import { updateUserService } from '../services/users/UpdateUserService';
import { deleteUserService } from '../services/users/DeleteUserService';
import { UploadedUserDocument } from '../dto/CreateUserDTO';

export class UserController {
  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const usuario = await getUserService.execute(id);

      return response.status(200).json(usuario);
    } catch (error) {
      return next(error);
    }
  }

  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const filterRole = String(request.query.role ?? '');
      const currentPage = Number(request.query.page ?? 1);
      const pageLength = Number(request.query.limit ?? 0);
      const categoryId = String(request.query.categoryId ?? '');
      const usuarios = await listUsersService.execute(
        filterRole,
        currentPage,
        pageLength,
        categoryId
      );

      return response.status(200).json(usuarios);
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const files = request.files as {
        [fieldname: string]: Express.Multer.File[];
      } | undefined;
      const getFile = (fieldname: string): UploadedUserDocument | null => {
        const file = files?.[fieldname]?.[0];
        return file ? { buffer: file.buffer, originalname: file.originalname } : null;
      };

      const usuarioLogado = request.user;
      const usuario = await createUserService.execute(
        {
          ...request.body,
          image: files?.image?.[0]?.buffer ?? null,
          identityDocument: getFile('identityDocument'),
          lastProofOfIncome: getFile('lastProofOfIncome'),
          proofOfAddress: getFile('proofOfAddress'),
        },
        usuarioLogado
      );

      response.status(201).json({ message: 'Usuário criado com sucesso!', user: usuario });
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const usuarioLogado = request.user;
      const usuario = await updateUserService.execute(
        id,
        {
          ...request.body,
          image: request.file?.buffer,
        },
        usuarioLogado
      );

      response.status(200).json(usuario);
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const result = await deleteUserService.execute(id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getUserImage(request: Request, response: Response, next: NextFunction) {
    try {
      const id = String(request.params.id);
      const userImage = await getUserImageService.execute(id);

      if (!userImage) {
        return response.status(404).json({
          message: 'Imagem não encontrada',
        });
      }

      const mimeType = getImageMimeType(userImage);

      if (!mimeType) {
        return response.status(415).json({
          message: 'Tipo de imagem não identificado',
        });
      }

      response.type(mimeType);
      return response.send(userImage);
    } catch (error) {
      return next(error);
    }
  }
}

export const userController = new UserController();
