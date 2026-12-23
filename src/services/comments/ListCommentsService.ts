import { AppError } from '../../middlewares/errorHandler';
import { commentRepository } from '../../repositories/CommentRepository';
import { isUUID } from '../../utils/functions';

export class ListCommentsService {
  async execute(requestId: string) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID de solicitação de crédito inválido');
    }

    const commentsList = await commentRepository.find({
      relations: ['user', 'user.role', 'request'],
      where: {
        request: {
          id: requestId,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return commentsList.map(comment => {
      return {
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      requestId: comment.request.id,
      user: {
        id: comment.user.id,
        cpf: comment.user.cpf,
        name: comment.user.name,
        email: comment.user.email,
        phone: comment.user.phone,
        income: comment.user.income,
        lastAccess: comment.user.lastAccess,
        image: comment.user.image ? `/api/users/${comment.user.id}/image` : null,
        role: comment.user.role.name,
      },
    };
    });
  }
}
export const listCommentsService = new ListCommentsService();
