import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import { commentController } from "../controllers/CommentController";


export const commentRouter = Router()
commentRouter.use(authMiddleware)

commentRouter.get('/:id', commentController.getById.bind(commentController))
commentRouter.put('/:id', commentController.update.bind(commentController))