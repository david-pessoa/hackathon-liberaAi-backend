import { NextFunction, Request, Response } from 'express';
import { createCommentService } from '../services/comments/CreateCommentService';
import { listCommentsService } from '../services/comments/ListCommentsService';
import { getCommentService } from '../services/comments/GetCommentService';
import { updateCommentService } from '../services/comments/UpdateCommentService';
import { deleteCommentService } from '../services/comments/DeleteCommentService';

export class CommentController {
  async getById(request: Request, response: Response, next: NextFunction) {
    try {
      const commentId = String(request.params.id);
      const comment = await getCommentService.execute(commentId, request.user.id);

      return response.status(200).json(comment);
    } catch (error) {
      return next(error);
    }
  }

  async list(request: Request, response: Response, next: NextFunction) {
    try {
      const requestId = String(request.params.id);
      const commentsList = await listCommentsService.execute(requestId);

      return response.status(200).json(commentsList);
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    try {
      const requestId = String(request.params.id);
      const comment = await createCommentService.execute(requestId, request.user.id, request.body);

      response.status(201).json(comment);
    } catch (error) {
      next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    try {
      const commentId = String(request.params.id);
      const comment = await updateCommentService.execute(commentId, request.user.id, request.body);

      response.status(200).json(comment);
    } catch (error) {
      next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const commentId = String(request.params.id);
      const result = await deleteCommentService.execute(commentId, request.user.id);

      return response.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }
}

export const commentController = new CommentController();
