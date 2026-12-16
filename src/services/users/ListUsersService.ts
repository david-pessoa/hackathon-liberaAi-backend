import { isEmpty } from '../../utils/functions';
import { userRepository } from '../../repositories/UserRepository';

export class ListUsersService {
  async execute(
    filterRole: string = '',
    currentPage: number = 1,
    pageLength: number = 10,
  ) {
    // Realiza tratamento dos dados
    if (currentPage < 1) currentPage = 1;
    if (pageLength < 1) pageLength = 10;

    const filterRoleUpper = filterRole.toUpperCase();

    let where = {};

    if (filterRoleUpper) {
      where = {
        ...where,
        role: { name: filterRoleUpper },
      };
    }

    // Paginação
    let skip = (currentPage - 1) * pageLength; //OFFSET: determina a página atual através dos registros que devem ser pulados

    const [users, registerNum] = await userRepository.findAndCount({
      where,
      relations: ['role'],
      order: {
        name: 'ASC',
      },
      take: pageLength,
      skip,
    });

    // Calcula o total de páginas existentes
    const totalPages = Math.ceil(registerNum / pageLength);

    return {
      users: users.map(user => ({
        id: user.id,
        name: user.name,
        cpf: user.cpf,
        email: user.email,
        phone: user.phone,
        income: user.income,
        lastAccess: user.lastAccess,
        image: user.image ? `/api/user/${user.id}/image` : null,
        role: user.role.name,
      })),
      pagination: {
        currentPage,
        totalPages,
        pageLength,
        totalItems: registerNum,
      },
    };
  }
}

export const listUsersService = new ListUsersService();
