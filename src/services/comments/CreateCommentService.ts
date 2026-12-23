import { CreateCommentDTO } from '../../dto/CommentDTO';
import { AppError } from '../../middlewares/errorHandler';
import { commentRepository } from '../../repositories/CommentRepository';
import { requestRepository } from '../../repositories/RequestRepository';
import { userRepository } from '../../repositories/UserRepository';
import { RequestStatus } from '../../types/TablesEnums';
import { isUUID } from '../../utils/functions';

export class CreateCommentService {
  async execute(requestId: string, loggedUserId: string, dados: CreateCommentDTO) {
    if (!isUUID(requestId)) {
      throw new AppError(400, 'ID da solicitação inválido');
    }

    const request = await requestRepository.findOne({
      where: {
        id: requestId,
      },
    });

    if (!request) {
      throw new AppError(404, 'ID de solicitação inexistente');
    }

    if (
      request.status === RequestStatus.CANCELLED ||
      request.status === RequestStatus.CONTRACTED ||
      request.status === RequestStatus.REJECTED
    ) {
      throw new AppError(403, 'Não é possível adicionar comentários a uma solicitação finalizada')
    }

    if (!dados.content) {
      throw new AppError(400, 'Conteúdo do comentário inválido');
    }

    const loggedUser = await userRepository.findOne({
      relations: ['role'],
      where: {
        id: loggedUserId,
      },
    });

    if (!loggedUser) {
      throw new AppError(500, 'ID de usuário autenticado não foi encontrado na base de dados');
    }

    if (loggedUser.role.name === 'CLIENT' && request.client.id !== loggedUserId) {
      throw new AppError(403, 'Cliente pode apenas comentar em suas próprias solicitações');
    }

    const comment = commentRepository.create({
      content: dados.content,
      request,
      user: loggedUser,
    });

    await commentRepository.save(comment);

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
        role: loggedUser.role.name,
      },
    };
  }
}

export const createCommentService = new CreateCommentService();
