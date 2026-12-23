
import { CommentDTO } from '../../dto/CommentDTO';
import { AppError } from '../../middlewares/errorHandler';
import { commentRepository } from '../../repositories/CommentRepository';
import { isUUID } from '../../utils/functions';

export class UpdateCommentService {
  async execute(commentId: string, loggedUserId: string, dados: CommentDTO) {

    if (!isUUID(commentId)) {
      throw new AppError(400, 'ID de tipo de documento inválido')
    }

    const comment = await commentRepository.findOne({
      relations: ['user', 'user.role', 'request'],
      where: { id: commentId },
    });

    if (!comment) {
      throw new AppError(404, 'ID de tipo de documento inexistente')
    }

    if (!dados.content) {
      throw new AppError(400, 'Conteúdo do comentário inválido');
    }

    if(comment.user.id !== loggedUserId) {
      throw new AppError(403, 'Não é possível editar o comentário de outros usuários')
    }

    comment.content = dados.content

    await commentRepository.save(comment)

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
export const updateCommentService = new UpdateCommentService();
