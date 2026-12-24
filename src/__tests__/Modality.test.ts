const modalityRepository = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
};
const documentTypeRepository = { find: jest.fn() };
jest.mock('../repositories/ModalityRepository', () => ({ modalityRepository }));
jest.mock('../repositories/DocumentTypeRepository', () => ({ documentTypeRepository }));

import { CreateModalityService } from '../services/modality/CreateModalityService';
import { GetModalityService } from '../services/modality/GetModalityService';

const id = '10743897-803e-496e-9b52-491d9dae8a6b';
beforeEach(() => jest.clearAllMocks());

describe('Modality', () => {
  it('valida nome, taxa e quantidade de parcelas', async () => {
    const service = new CreateModalityService();
    await expect(
      service.execute({ name: '', rate: 2, numberOfInstallments: 14, documentTypeIds: [] })
    ).rejects.toMatchObject({ statusCode: 400 });
    await expect(
      service.execute({ name: 'Pessoal', rate: 0, numberOfInstallments: 14, documentTypeIds: [] })
    ).rejects.toMatchObject({ statusCode: 400 });
    await expect(
      service.execute({ name: 'Pessoal', rate: 2, numberOfInstallments: 0, documentTypeIds: [] })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejeita tipo de documento inexistente', async () => {
    modalityRepository.create.mockReturnValue({});
    documentTypeRepository.find.mockResolvedValue([]);
    await expect(
      new CreateModalityService().execute({
        name: 'Pessoal',
        rate: 4.5,
        numberOfInstallments: 14,
        documentTypeIds: [id],
      })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('associa os tipos de documento à modalidade', async () => {
    const modality = { id, name: 'Pessoal', rate: 4.5, numberOfInstallments: 14 };
    const types = [{ id, name: 'Identidade' }];
    modalityRepository.create.mockReturnValue(modality);
    documentTypeRepository.find.mockResolvedValue(types);
    modalityRepository.save.mockResolvedValue(modality);
    const result = await new CreateModalityService().execute({
      name: 'Pessoal',
      rate: 4.5,
      numberOfInstallments: 14,
      documentTypeIds: [id],
    });
    expect((modality as typeof modality & { documentTypes?: unknown[] }).documentTypes).toEqual(
      types
    );
    expect(result).toBe(modality);
  });

  it('rejeita modalidade inexistente na consulta', async () => {
    modalityRepository.findOne.mockResolvedValue(null);
    await expect(new GetModalityService().execute(id)).rejects.toMatchObject({ statusCode: 404 });
  });
});
