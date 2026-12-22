import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { documentController } from '../controllers/DocumentController';

export const documentRouter = Router();

documentRouter.use(authMiddleware);

documentRouter.get(
  '/',
  authorizeRoles('ANALYST', 'ADMIN'),
  documentController.listAll.bind(documentController)
);

documentRouter.get('/:id', documentController.getById.bind(documentController));
