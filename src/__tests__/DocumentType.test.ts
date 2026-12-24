const documentTypeRepository = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
};
jest.mock('../repositories/DocumentTypeRepository', () => ({ documentTypeRepository }));

import { CreateDocumentTypeService } from '../services/documentType/CreateDocumentTypeService';
import { GetDocumentTypeService } from '../services/documentType/GetDocumentTypeService';
import { UpdateDocumentTypeService } from '../services/documentType/UpdateDocumentTypeService';
import { DeleteDocumentTypeService } from '../services/documentType/DeleteDocumentTypeService';

const id = '10743897-803e-496e-9b52-491d9dae8a6b';
beforeEach(() => jest.clearAllMocks());

describe('DocumentType', () => {
  it('rejeita criação sem nome', async () => {
    await expect(new CreateDocumentTypeService().execute({ name: '' })).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('rejeita identificador inválido', async () => {
    await expect(new GetDocumentTypeService().execute('invalido')).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('retorna erro quando o tipo não existe', async () => {
    documentTypeRepository.findOne.mockResolvedValue(null);
    await expect(new GetDocumentTypeService().execute(id)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('atualiza e persiste o nome do tipo', async () => {
    const documentType = { id, name: 'Antigo' };
    documentTypeRepository.findOne.mockResolvedValue(documentType);
    documentTypeRepository.save.mockResolvedValue(documentType);
    await new UpdateDocumentTypeService().execute(id, { name: 'Novo' });
    expect(documentType.name).toBe('Novo');
    expect(documentTypeRepository.save).toHaveBeenCalledWith(documentType);
  });
});
