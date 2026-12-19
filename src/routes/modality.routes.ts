import { Router } from 'express';

import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { modalityController } from '../controllers/ModalityController';

export const modalityRouter = Router();

modalityRouter.use(authMiddleware);
modalityRouter.get('/', modalityController.list.bind(modalityController));
modalityRouter.post(
  '/',
  authorizeRoles('ADMIN'),
  modalityController.create.bind(modalityController)
);
modalityRouter.get('/:id', modalityController.getById.bind(modalityController));
modalityRouter.patch(
  '/:id',
  authorizeRoles('ADMIN'),
  modalityController.update.bind(modalityController)
);
modalityRouter.delete(
  '/:id',
  authorizeRoles('ADMIN'),
  modalityController.delete.bind(modalityController)
);
