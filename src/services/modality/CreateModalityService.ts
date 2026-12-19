import { In } from 'typeorm';
import { CreateModalityDTO } from '../../dto/CreateModalityDTO';
import { AppError } from '../../middlewares/errorHandler';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { modalityRepository } from '../../repositories/ModalityRepository';
import { hasItems } from '../../utils/functions';

export class CreateModalityService {
  async execute(dados: CreateModalityDTO) {
    if (!dados.name) {
      throw new AppError(400, 'Nome inválido');
    }

    if (!dados.rate) {
      throw new AppError(400, 'Taxa inválida');
    }

    if (!dados.numberOfInstallments) {
      throw new AppError(400, 'Número de parcelas inválido');
    }

    const modality = modalityRepository.create({
      name: dados.name,
      rate: dados.rate,
      numberOfInstallments: dados.numberOfInstallments,
    });

    modalityRepository.save(modality);

    if (hasItems(dados.documentTypeIds)) {
      const documentTypes = await documentTypeRepository.find({
        where: {
          id: In(dados.documentTypeIds),
        },
      });
      if (documentTypes.length !== new Set(dados.documentTypeIds).size) {
        throw new AppError(404, 'Um ou mais tipos de documentos não foram encontrados');
      }
      modality.documentTypes = documentTypes
      await modalityRepository.save(documentTypes)
    }
    return modality
  }
}
export const createModalityService = new CreateModalityService();
