import { Router } from 'express';

import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { documentTypeController } from '../controllers/DocumentTypeController';

export const documentTypeRouter = Router();

documentTypeRouter.use(authMiddleware);
documentTypeRouter.get('/', documentTypeController.list.bind(documentTypeController));
documentTypeRouter.post(
  '/',
  authorizeRoles('ADMIN'),
  documentTypeController.create.bind(documentTypeController)
);
documentTypeRouter.get('/:id', documentTypeController.getById.bind(documentTypeController));
documentTypeRouter.put(
  '/:id',
  authorizeRoles('ADMIN'),
  documentTypeController.update.bind(documentTypeController)
);
documentTypeRouter.delete(
  '/:id',
  authorizeRoles('ADMIN'),
  documentTypeController.delete.bind(documentTypeController)
);
