import { modalityRepository } from '../../repositories/ModalityRepository';

export class ListModalitiesService {
  async execute() {
    const modalities = await modalityRepository.find({
      relations: ['documentTypes'],
      order: {
        name: 'ASC',
      },
    });

    return modalities;
  }
}
export const listModalitiesService = new ListModalitiesService();
