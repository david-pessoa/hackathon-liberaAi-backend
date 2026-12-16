import { CreateUserDTO } from '../../dto/CreateUserDTO';
import { Role } from '../../entities/Role';
import { User } from '../../entities/User';
import { AppError } from '../../middlewares/errorHandler';
import { roleRepository } from '../../repositories/RoleRepository';
import { userRepository } from '../../repositories/UserRepository';
import { documentRepository } from '../../repositories/DocumentRepository';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { DocumentType } from '../../entities/DocumentType';
import bcrypt from 'bcryptjs';
import path from 'node:path';

export class CreateUserService {
  async execute(dados: CreateUserDTO, usuarioLogado: User | undefined) {
    const usuarioExistente = await userRepository.findOne({
      where: [{ cpf: dados.cpf }, { email: dados.email }],
    });

    if (usuarioExistente) {
      throw new AppError(409, 'O email ou CPF utilizado já está cadastrado');
    }

    if (usuarioLogado) {
      const cargoDoDonoDoToken = usuarioLogado.role.name;

      // Se o usuário logado é cliente
      if (cargoDoDonoDoToken === 'CLIENT') {
        throw new AppError(403, 'Cliente não pode criar contas');
      }
    }

    let roleBuscada: Role | null = null;

    // Extraí role passada no corpo da requisição
    if (dados.role) {
      roleBuscada = await roleRepository.findOne({
        where: { name: dados.role.toUpperCase() },
      });

      if (!roleBuscada) {
        throw new AppError(404, 'Role não encontrada');
      }

      // Na ausência de role no corpo da requsição, atribui role de aluno
    } else {
      roleBuscada = await roleRepository.findOne({
        where: { name: 'CLIENT' },
      });

      if (!roleBuscada) {
        throw new AppError(500, 'Role padrão CLIENT não encontrada');
      }
    }

    const senhaCriptografada = await bcrypt.hash(dados.password, 10);

    const usuario = userRepository.create({
      cpf: dados.cpf,
      phone: dados.phone,
      name: dados.name,
      email: dados.email,
      income: roleBuscada.name === 'CLIENT' ? dados.income : null,
      password: senhaCriptografada,
      image: dados.image ?? null,
      role: roleBuscada,
    });

    if (roleBuscada.name !== 'CLIENT') {
      await userRepository.save(usuario);
      const { password: _, ...usuarioSemSenha } = usuario;
      return {
        ...usuarioSemSenha,
        image: usuario.image ? `/api/user/${usuario.id}/image` : null,
      };
    }

    // Salva documentos enviados em anexo

    const documents = [
      ['identityDocument', dados.identityDocument],
      ['lastProofOfIncome', dados.lastProofOfIncome],
      ['proofOfAddress', dados.proofOfAddress],
    ] as const;

    for (const [documentTypeName, file] of documents) {
      if (!file) continue;

      let documentType: DocumentType | null = null;
      if (documentTypeName === 'identityDocument') {
        documentType = await documentTypeRepository.findOne({
          where: { name: 'Documento de identidade' },
        });
      } else if (documentTypeName === 'lastProofOfIncome') {
        documentType = await documentTypeRepository.findOne({
          where: { name: 'Último comprovante de renda' },
        });
      } else if (documentTypeName === 'proofOfAddress') {
        documentType = await documentTypeRepository.findOne({
          where: { name: 'Comprovante de residência' },
        });
      }

      console.log('docType:', documentType);

      if (!documentType) {
        throw new AppError(404, `Tipo de documento não encontrado: ${documentTypeName}`);
      }

      await documentRepository.save(
        documentRepository.create({
          file: file.buffer,
          fileName: file.originalname,
          fileExtension: path.extname(file.originalname).replace('.', '').toLowerCase(),
          client: usuario,
          documentType,
        })
      );
    }

    await userRepository.save(usuario);

    const { password: _, ...usuarioSemSenha } = usuario;
    return {
      ...usuarioSemSenha,
      image: usuario.image ? `/api/user/${usuario.id}/image` : null,
    };
  }
}
export const createUserService = new CreateUserService();
