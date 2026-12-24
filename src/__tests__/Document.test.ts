const documentRepository = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
};
const documentTypeRepository = { findOne: jest.fn() };
const userRepository = { findOne: jest.fn() };

jest.mock('../repositories/DocumentRepository', () => ({ documentRepository }));
jest.mock('../repositories/DocumentTypeRepository', () => ({ documentTypeRepository }));
jest.mock('../repositories/UserRepository', () => ({ userRepository }));

import { UploadDocumentService } from '../services/documents/UploadDocumentService';
import { GetDocumentFileService } from '../services/documents/GetDocumentFileService';
import { DeleteDocumentService } from '../services/documents/DeleteDocumentService';

const id = '10743897-803e-496e-9b52-491d9dae8a6b';
const user = {
  id,
  cpf: '12345678901',
  name: 'Cliente',
  email: 'cliente@email.com',
  phone: '11999999999',
  lastAccess: new Date(),
  image: null,
  role: { name: 'CLIENT' },
};
const file = { buffer: Buffer.from('arquivo'), originalname: 'documento.pdf' };

beforeEach(() => jest.clearAllMocks());

describe('Document', () => {
  it('exige um tipo de documento válido no upload', async () => {
    await expect(
      new UploadDocumentService().execute({ documentTypeId: 'invalido', file }, id)
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('não permite upload sem arquivo', async () => {
    documentTypeRepository.findOne.mockResolvedValue({ id, name: 'Identidade' });
    await expect(
      new UploadDocumentService().execute({ documentTypeId: id, file: undefined as never }, id)
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('salva o buffer e a extensão do arquivo', async () => {
    documentTypeRepository.findOne.mockResolvedValue({ id, name: 'Identidade' });
    userRepository.findOne.mockResolvedValue(user);
    const document = {
      id,
      file: file.buffer,
      fileName: file.originalname,
      fileExtension: 'pdf',
      client: user,
      documentType: { id },
    };
    documentRepository.create.mockReturnValue(document);
    documentRepository.save.mockResolvedValue(document);
    const result = await new UploadDocumentService().execute({ documentTypeId: id, file }, id);
    expect(documentRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ file: file.buffer, fileExtension: 'pdf' })
    );
    expect(result.fileExtension).toBe('pdf');
  });

  it('retorna o arquivo armazenado como buffer', async () => {
    documentRepository.findOne.mockResolvedValue({ file: file.buffer, fileExtension: 'PDF' });
    const result = await new GetDocumentFileService().execute(id);
    expect(result.file).toEqual(file.buffer);
    expect(result.fileExtension).toBe('pdf');
  });

  it('impede que outro usuário remova o documento', async () => {
    documentRepository.findOne.mockResolvedValue({ id, client: { id: 'outro-usuario' } });
    await expect(new DeleteDocumentService().execute(id, id)).rejects.toMatchObject({
      statusCode: 403,
    });
  });
});
