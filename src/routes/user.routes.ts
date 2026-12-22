import { Router } from 'express';
import { userController } from '../controllers/UserController';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/uploadMiddleware';
import { documentController } from '../controllers/DocumentController';

export const userRouter = Router();

userRouter.post(
  '/',
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'identityDocument', maxCount: 1 },
    { name: 'lastProofOfIncome', maxCount: 1 },
    { name: 'proofOfAddress', maxCount: 1 },
  ]),
  userController.create.bind(userController)
);

userRouter.use(authMiddleware);

userRouter.get('/', userController.list.bind(userController));

userRouter.get(
  '/documents',
  authorizeRoles('CLIENT', 'ADMIN'),
  documentController.listUserDocuments.bind(documentController)
);

userRouter.get('/:id/image', userController.getUserImage);

userRouter.get('/:id', userController.getById.bind(userController));

userRouter.patch(
  '/:id',
  upload.single('image'),
  authorizeRoles('ADMIN'),
  userController.update.bind(userController)
);

userRouter.delete('/:id', authorizeRoles('ADMIN'), userController.delete.bind(userController));

// Rotas de criação e listagem de documentos do usuário
userRouter.post(
  '/documents',
  upload.fields([{ name: 'file', maxCount: 1 }]),
  authorizeRoles('CLIENT', 'ADMIN'),
  documentController.create.bind(documentController)
);
