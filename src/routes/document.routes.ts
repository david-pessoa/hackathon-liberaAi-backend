import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { documentController } from '../controllers/DocumentController';
import { upload } from '../middlewares/uploadMiddleware';

export const documentRouter = Router();

documentRouter.use(authMiddleware);

documentRouter.get(
  '/',
  authorizeRoles('ANALYST', 'ADMIN'),
  documentController.listAll.bind(documentController)
);

documentRouter.get('/file/:id', documentController.getDocumentFile.bind(documentController));

documentRouter.get('/:id', documentController.getById.bind(documentController));

documentRouter.put(
  '/:id',
  upload.fields([{ name: 'file', maxCount: 1 }]),
  documentController.update.bind(documentController)
);

documentRouter.delete('/:id', documentController.delete.bind(documentController));
