import { Router } from 'express';

import { authMiddleware } from '../middlewares/authMiddleware';
import { documentTypeController } from '../controllers/DocumentTypeController';

export const documentTypeRouter = Router();

documentTypeRouter.use(authMiddleware);
documentTypeRouter.get('/', documentTypeController.list.bind(documentTypeController));
documentTypeRouter.post('/', documentTypeController.create.bind(documentTypeController));



