import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requestController } from '../controllers/RequestController';
import { upload } from '../middlewares/uploadMiddleware';

export const requestRouter = Router();

// Rota pública — qualquer um pode fazer login
requestRouter.use(authMiddleware);

requestRouter.post(
  '/',
  upload.array('documents', 4),
  requestController.create.bind(requestController)
);
