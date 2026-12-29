import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middlewares/authMiddleware';
import { requestController } from '../controllers/RequestController';
import { upload } from '../middlewares/uploadMiddleware';
import { commentController } from '../controllers/CommentController';

export const requestRouter = Router();

// Rota pública — qualquer um pode fazer login
requestRouter.use(authMiddleware);

requestRouter.get('/', requestController.list.bind(requestController));

requestRouter.post(
  '/',
  upload.fields([
    { name: 'identityDocument', maxCount: 1 },
    { name: 'lastProofOfIncome', maxCount: 1 },
    { name: 'penultimateProofOfIncome', maxCount: 1 },
    { name: 'thirdToLastProofOfIncome', maxCount: 1 },
    { name: 'proofOfAddress', maxCount: 1 },
    { name: 'bankStatement', maxCount: 1 },
    { name: 'authorizationForEnrollment', maxCount: 1 },
    { name: 'vehiclePurchaseProposalOrPriceQuote', maxCount: 1 },
    { name: 'vehicleDocument', maxCount: 1 },
    { name: 'upToDatePropertyRegistrationRecord', maxCount: 1 },
    { name: 'currentIPTUPayment', maxCount: 1 },
  ]),
  authorizeRoles('CLIENT'),
  requestController.create.bind(requestController)
);

requestRouter.patch('/:id/assignment', requestController.assignAnalystById.bind(requestController));

requestRouter.patch(
  '/:id/status',
  requestController.changeRequestStatusById.bind(requestController)
);

requestRouter.get('/:id', requestController.getById.bind(requestController));

requestRouter.patch(
  '/:id/documents/:documentId/review',
  authorizeRoles('ANALYST', 'ADMIN'),
  requestController.reviewDocument.bind(requestController)
);

requestRouter.patch(
  '/:id',
  upload.fields([
    { name: 'identityDocument', maxCount: 1 },
    { name: 'lastProofOfIncome', maxCount: 1 },
    { name: 'penultimateProofOfIncome', maxCount: 1 },
    { name: 'thirdToLastProofOfIncome', maxCount: 1 },
    { name: 'proofOfAddress', maxCount: 1 },
    { name: 'bankStatement', maxCount: 1 },
    { name: 'authorizationForEnrollment', maxCount: 1 },
    { name: 'vehiclePurchaseProposalOrPriceQuote', maxCount: 1 },
    { name: 'vehicleDocument', maxCount: 1 },
    { name: 'upToDatePropertyRegistrationRecord', maxCount: 1 },
    { name: 'currentIPTUPayment', maxCount: 1 },
  ]),
  authorizeRoles('CLIENT'),
  requestController.update.bind(requestController)
);

requestRouter.delete(
  '/:id',
  authorizeRoles('ADMIN'),
  requestController.delete.bind(requestController)
);

requestRouter.get(
  '/:id/status-history',
  requestController.getRequestStatusHistoryById.bind(requestController)
);

requestRouter.post('/:id/comments', commentController.create.bind(commentController));
requestRouter.get('/:id/comments', commentController.list.bind(commentController));
