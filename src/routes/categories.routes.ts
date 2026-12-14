import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { categoryController } from '../controllers/CategoryController';

export const categoryRouter = Router();

categoryRouter.use(authMiddleware);
categoryRouter.get('/', categoryController.list.bind(categoryController));
categoryRouter.get('/:id', categoryController.getById.bind(categoryController));

categoryRouter.post(
  '/',
  authorizeRoles('MANAGER'),
  categoryController.create.bind(categoryController)
);
categoryRouter.put(
  '/:id',
  authorizeRoles('MANAGER'),
  categoryController.update.bind(categoryController)
);
categoryRouter.delete(
  '/:id',
  authorizeRoles('MANAGER'),
  categoryController.delete.bind(categoryController)
);
