import { AppError } from '../../middlewares/errorHandler';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID } from '../../utils/functions';

export class GetUserCategoriesService {
  async execute(id: string) {
    if (!isUUID(id)) {
      throw new AppError(400, 'ID de usuário inválido');
    }

    const user = await userRepository.findOne({
      where: { id },
      relations: ['role', 'categories'],
    });

    if (!user) {
      throw new AppError(404, 'Funcionário não encontrado');
    }

    const userCategories = user.categories?.map(function (category) {
      return { id: category.id, name: category.name };
    });

    return userCategories
  }
}

export const getUserCategoriesService = new GetUserCategoriesService();
