const commentRepository = {
  findOne: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
};
const requestRepository = { findOne: jest.fn() };
const userRepository = { findOne: jest.fn() };

jest.mock('../repositories/CommentRepository', () => ({ commentRepository }));
jest.mock('../repositories/RequestRepository', () => ({ requestRepository }));
jest.mock('../repositories/UserRepository', () => ({ userRepository }));

import { CreateCommentService } from '../services/comments/CreateCommentService';
import { DeleteCommentService } from '../services/comments/DeleteCommentService';
import { UpdateCommentService } from '../services/comments/UpdateCommentService';
import { RequestStatus } from '../types/TablesEnums';

const id = '10743897-803e-496e-9b52-491d9dae8a6b';
const user = {
  id,
  cpf: '12345678901',
  name: 'Cliente',
  email: 'cliente@email.com',
  phone: '11999999999',
  income: 5000,
  lastAccess: new Date(),
  image: null,
  role: { name: 'CLIENT' },
};
const request = { id, status: RequestStatus.REQUESTED, client: { id } };

beforeEach(() => jest.clearAllMocks());

describe('Comment', () => {
  it('não permite comentário sem conteúdo', async () => {
    requestRepository.findOne.mockResolvedValue(request);
    await expect(new CreateCommentService().execute(id, id, { content: '' })).rejects.toMatchObject(
      { statusCode: 400 }
    );
  });

  it('não permite comentário de cliente em solicitação de outro cliente', async () => {
    requestRepository.findOne.mockResolvedValue({ ...request, client: { id: 'outro-usuario' } });
    userRepository.findOne.mockResolvedValue(user);
    await expect(
      new CreateCommentService().execute(id, id, { content: 'Comentário' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('não permite comentários em solicitação finalizada', async () => {
    requestRepository.findOne.mockResolvedValue({ ...request, status: RequestStatus.REJECTED });
    await expect(
      new CreateCommentService().execute(id, id, { content: 'Comentário' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('permite atualizar somente o comentário do próprio usuário', async () => {
    const comment = {
      id,
      content: 'antigo',
      createdAt: new Date(),
      user: { id: 'outro' },
      request,
    };
    commentRepository.findOne.mockResolvedValue(comment);
    await expect(
      new UpdateCommentService().execute(id, id, { content: 'novo' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('permite criar comentário válido e persiste o autor', async () => {
    requestRepository.findOne.mockResolvedValue(request);
    userRepository.findOne.mockResolvedValue(user);
    const comment = { id, content: 'Comentário', createdAt: new Date(), request, user };
    commentRepository.create.mockReturnValue(comment);
    commentRepository.save.mockResolvedValue(comment);
    const result = await new CreateCommentService().execute(id, id, { content: comment.content });
    expect(commentRepository.save).toHaveBeenCalledWith(comment);
    expect(result.content).toBe('Comentário');
    expect(result.user.id).toBe(id);
  });
});
