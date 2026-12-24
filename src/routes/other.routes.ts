import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { requestController } from '../controllers/RequestController';

export const otherRouter = Router();

otherRouter.use(authMiddleware)

otherRouter.get(
  '/dashboard',
  authorizeRoles('ADMIN', 'ANALYST'),
  requestController.getDashboard.bind(requestController)
);
