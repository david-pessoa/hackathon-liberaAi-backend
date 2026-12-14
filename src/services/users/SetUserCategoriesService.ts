import { AppDataSource } from '../../config/data-source';
import { Category } from '../../entities/Category';
import { AppError } from '../../middlewares/errorHandler';
import { categoryRepository } from '../../repositories/CategoryRepository';
import { occurrenceRepository } from '../../repositories/OccurrenceRepository';
import { userRepository } from '../../repositories/UserRepository';
import { isUUID } from '../../utils/functions';

export class SetUserCategoriesService {
  async execute(userId: string, categoryIds: string[]) {
    if (!isUUID(userId)) {
      throw new AppError(400, 'ID de usuário inválido');
    }

    const usuario = await userRepository.findOne({
      where: { id: userId },
      relations: ['role', 'categories', 'assignedOccurrences'],
    });

    if (!usuario) {
      throw new AppError(404, 'Usuário não encontrado');
    }

    if (usuario.role.name !== 'EMPLOYEE') {
      throw new AppError(403, 'Usuário encontrado não é funcionário');
    }

    let EmployeeCategories: Category[] = [];
    for (const id of categoryIds) {
      const category = await categoryRepository.findOne({
        where: { id },
      });

      if (!category) {
        throw new AppError(404, 'ID de categoria inexistente');
      }

      EmployeeCategories.push(category);
    }

    const assignedOccurrences = usuario.assignedOccurrences;
    for (const employeeOccurrence of assignedOccurrences) {
      const occurrence = await occurrenceRepository.findOne({
        where: { id: employeeOccurrence.id },
        relations: ['category', 'assignedEmployee'],
      });

      if (!occurrence) {
        throw new AppError(500, 'Ocorrência atribuída ao funcionário não existente');
      }

      if (!categoryIds.includes(occurrence.category.id)) {
        await AppDataSource.query(`UPDATE "occurrences" SET "employee_id" = NULL WHERE "id" = $1`, [
          occurrence.id,
        ]);
      }
    }

    usuario.categories = EmployeeCategories;
    await userRepository.save(usuario);

    return usuario.categories;
  }
}

export const setUserCategoriesService = new SetUserCategoriesService();
