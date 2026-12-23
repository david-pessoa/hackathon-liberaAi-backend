import { AppError } from '../../middlewares/errorHandler';
import { commentRepository } from '../../repositories/CommentRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID } from '../../utils/functions';

export class GetCommentService {
  async execute(commentId: string, loggedUserId: string) {
    if (!isUUID(commentId)) {
      throw new AppError(400, 'ID de tipo de documento inválido');
    }

    const comment = await commentRepository.findOne({
      relations: ['user', 'user.role', 'request', 'request.client'],
      where: { id: commentId },
    });

    if (!comment) {
      throw new AppError(404, 'ID de tipo de documento inexistente');
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where: { id: loggedUserId },
    });

    if (!loggedUser) {
      throw new AppError(500, 'ID de usuário logado não existe na base de dados');
    }

    if (loggedUser.role.name === 'CLIENT' && comment.request.client.id !== loggedUserId) {
      throw new AppError(
        403,
        'Usuário cliente pode visualizar apenas comentários de suas próprias solicitações'
      );
    }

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
  }
}
export const getCommentService = new GetCommentService();
