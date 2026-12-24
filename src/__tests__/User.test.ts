const userRepository = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
};
const roleRepository = { findOne: jest.fn() };
const documentRepository = { create: jest.fn(), save: jest.fn() };
const documentTypeRepository = { findOne: jest.fn() };
jest.mock('../repositories/UserRepository', () => ({ userRepository }));
jest.mock('../repositories/RoleRepository', () => ({ roleRepository }));
jest.mock('../repositories/DocumentRepository', () => ({ documentRepository }));
jest.mock('../repositories/DocumentTypeRepository', () => ({ documentTypeRepository }));

import { CreateUserService } from '../services/users/CreateUserService';
import { GetUserService } from '../services/users/GetUserService';
import { UpdateUserService } from '../services/users/UpdateUserService';
import { DeleteUserService } from '../services/users/DeleteUserService';

const id = '10743897-803e-496e-9b52-491d9dae8a6b';
const data = {
  cpf: '12345678901',
  email: 'cliente@email.com',
  phone: '11999999999',
  name: 'Cliente',
  password: 'senha',
  income: 5000,
};
const role = { id, name: 'CLIENT' };

beforeEach(() => jest.clearAllMocks());

describe('User', () => {
  it('não permite CPF ou email já cadastrado', async () => {
    userRepository.findOne.mockResolvedValue({ id });
    await expect(new CreateUserService().execute(data, undefined)).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('não permite que cliente crie contas', async () => {
    userRepository.findOne.mockResolvedValue(null);
    await expect(
      new CreateUserService().execute(data, { role: { name: 'CLIENT' } } as never)
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('cria cliente com role padrão e senha criptografada', async () => {
    userRepository.findOne.mockResolvedValueOnce(null);
    roleRepository.findOne.mockResolvedValue(role);
    const user = { id, ...data, password: 'hash', role };
    userRepository.create.mockReturnValue(user);
    userRepository.save.mockResolvedValue(user);
    const result = await new CreateUserService().execute(data, undefined);
    expect(userRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ role, income: data.income })
    );
    expect(userRepository.create.mock.calls[0][0].password).not.toBe(data.password);
    expect((result as { password?: string }).password).toBeUndefined();
  });

  it('valida identificador ao consultar usuário', async () => {
    await expect(new GetUserService().execute('invalido')).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('retorna erro ao excluir usuário inexistente', async () => {
    userRepository.findOne.mockResolvedValue(null);
    await expect(new DeleteUserService().execute(id)).rejects.toMatchObject({ statusCode: 404 });
  });

  it('atualiza dados e remove a imagem quando solicitado', async () => {
    const user = { id, ...data, role, image: Buffer.from('imagem') };
    userRepository.findOne.mockResolvedValue(user);
    userRepository.save.mockResolvedValue(user);
    const result = await new UpdateUserService().execute(id, {
      name: 'Novo nome',
      removeImage: true,
    });
    expect(user.name).toBe('Novo nome');
    expect(user.image).toBeNull();
    expect(result.image).toBeNull();
  });
});
