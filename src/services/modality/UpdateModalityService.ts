import { In } from 'typeorm';
import { ModalityDTO } from '../../dto/CreateModalityDTO';
import { AppError } from '../../middlewares/errorHandler';
import { documentTypeRepository } from '../../repositories/DocumentTypeRepository';
import { modalityRepository } from '../../repositories/ModalityRepository';
import { hasItems, isUUID } from '../../utils/functions';
import { validInstallmentOptions } from '../../utils/installments';

export class UpdateModalityService {
  async execute(id: string, dados: ModalityDTO) {
    if (!isUUID(id)) {
      throw new AppError(400, 'ID de modalidade inválido');
    }

    const modality = await modalityRepository.findOne({
      where: { id },
    });

    if (!modality) {
      throw new AppError(404, 'ID de modalidade inexistente');
    }

    if (dados.name) {
      modality.name = dados.name;
    }

    if (dados.rate) {
      modality.rate = dados.rate;
    }

    if (dados.numberOfInstallments !== undefined) {
      if (!Number.isInteger(dados.numberOfInstallments) || dados.numberOfInstallments <= 0) {
        throw new AppError(400, 'Número de parcelas inválido');
      }
      modality.numberOfInstallments = dados.numberOfInstallments;
    }

    if (dados.installmentOptions !== undefined) {
      modality.installmentOptions = dados.installmentOptions;
    }
    if (modality.numberOfInstallments != null &&
        !validInstallmentOptions(modality.installmentOptions ?? [modality.numberOfInstallments], modality.numberOfInstallments)) {
      throw new AppError(400, 'Opções de parcelas inválidas');
    }

    if (hasItems(dados.documentTypeIds)) {
      const documentTypes = await documentTypeRepository.find({
        where: {
          id: In(dados.documentTypeIds),
        },
      });
      if (documentTypes.length !== new Set(dados.documentTypeIds).size) {
        throw new AppError(404, 'Um ou mais tipos de documentos não foram encontrados');
      }
      modality.documentTypes = documentTypes;
    }

    await modalityRepository.save(modality);
    return modality;
  }
}
export const updateModalityService = new UpdateModalityService();
