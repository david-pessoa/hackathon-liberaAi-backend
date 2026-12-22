import { AppError } from "../../middlewares/errorHandler";
import { documentRepository } from "../../repositories/DocumentRepository";
import { userRepository } from "../../repositories/UserRepository";

export class ListUserDocumentsService {
  async execute(loggedUserId: string) {

    const loggedUser = await userRepository.findOne({
          relations: ['role'],
          where: {
            id: loggedUserId,
          },
        });
    
        if (!loggedUser) {
          throw new AppError(500, 'ID de usuário logado não existe na base de dados');
        }

    const documentsList = await documentRepository.find({
      order: {
        fileName: 'ASC',
      },
    });

    return documentsList;
  }
}
export const listUserDocumentsService = new ListUserDocumentsService();
