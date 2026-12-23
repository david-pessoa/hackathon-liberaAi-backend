import { AppError } from '../../middlewares/errorHandler';
import { commentRepository } from '../../repositories/CommentRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID } from '../../utils/functions';

export class DeleteCommentService {
  async execute(commentId: string, loggedUserId: string) {
    if (!isUUID(commentId)) {
      throw new AppError(400, 'ID de tipo de documento inválido');
    }

    const comment = await commentRepository.findOne({
      relations: ['user'],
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
      throw new AppError(500, 'ID de usuário logado não encontrado na base de dados');
    }

    if (loggedUser.role.name !== 'ADMIN' && comment.user.id !== loggedUserId) {
      throw new AppError(403, 'O usuário pode apenas deletar seus próprios comentários');
    }

    await commentRepository.remove(comment);

    return {
      message: 'Comentário deletado com sucesso',
    };
  }
}
export const deleteCommentService = new DeleteCommentService();
