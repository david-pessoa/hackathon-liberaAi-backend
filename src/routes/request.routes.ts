import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { requestController } from '../controllers/RequestController';
import { upload } from '../middlewares/uploadMiddleware';

export const requestRouter = Router();

// Rota pública — qualquer um pode fazer login
requestRouter.use(authMiddleware);

requestRouter.post(
  '/',
  upload.array('documents', 4),
  authorizeRoles('ANALYST', 'ADMIN'),
  requestController.create.bind(requestController)
);

requestRouter.get('/:id', requestController.getById.bind(requestController));
requestRouter.get('/', requestController.list.bind(requestController));
