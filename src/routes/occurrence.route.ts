import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { occurrenceController } from '../controllers/OccurrenceController';
import { upload } from '../middlewares/uploadMiddleware';

export const occurrenceRouter = Router();

occurrenceRouter.use(authMiddleware);
occurrenceRouter.get('/', occurrenceController.list.bind(occurrenceController));
occurrenceRouter.get('/:id', occurrenceController.getById.bind(occurrenceController));
occurrenceRouter.delete(
  '/:id',
  authorizeRoles('REQUESTER'),
  occurrenceController.delete.bind(occurrenceController)
);
occurrenceRouter.put(
  '/:id',
  authorizeRoles('REQUESTER', 'MANAGER'),
  upload.single('image'),
  occurrenceController.update.bind(occurrenceController)
);
occurrenceRouter.post(
  '/',
  authorizeRoles('REQUESTER'),
  upload.single('image'),
  occurrenceController.create.bind(occurrenceController)
);

occurrenceRouter.get('/:id/image', occurrenceController.getImage);
occurrenceRouter.patch(
  '/:id/assignment',
  authorizeRoles('MANAGER'),
  occurrenceController.assignToEmployee.bind(occurrenceController)
);
