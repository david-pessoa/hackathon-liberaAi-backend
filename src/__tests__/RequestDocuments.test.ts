import { Document } from '../entities/Document';
import { DocumentType } from '../entities/DocumentType';
import { Request as CreditRequest } from '../entities/Request';
import { RequestRisk, RequestStatus } from '../types/TablesEnums';

const requestRepository = { manager: { transaction: jest.fn() } };
jest.mock('../repositories/RequestRepository', () => ({ requestRepository }));

import { UpdateRequestService } from '../services/request/UpdateRequestService';

const requests = { findOne: jest.fn(), findOneOrFail: jest.fn(), save: jest.fn() };
const documents = { create: jest.fn(), save: jest.fn() };
const documentTypes = { findOne: jest.fn() };
const manager = { getRepository: jest.fn() };
const service = new UpdateRequestService();
const requestId = '10743897-803e-496e-9b52-491d9dae8a6b';
const clientId = 'aa743897-803e-496e-9b52-491d9dae8a6b';
const identityType = { id: 'identity-type', fieldName: 'identityDocument', name: 'Identidade' };
const incomeType = { id: 'income-type', fieldName: 'lastProofOfIncome', name: 'Renda' };
const client = { id: clientId, name: 'Cliente', role: { name: 'CLIENT' } };
const previousDocument = {
  id: 'previous-document',
  file: Buffer.from('identidade anterior'),
  fileName: 'identidade.pdf',
  fileExtension: 'pdf',
  client,
  documentType: identityType,
};
let creditRequest: {
  id: string;
  status: RequestStatus;
  risk: RequestRisk;
  client: typeof client;
  analyst: null;
  documents: typeof previousDocument[];
};

beforeEach(() => {
  jest.resetAllMocks();
  creditRequest = {
    id: requestId,
    status: RequestStatus.PENDING_DOCUMENTATION,
    risk: RequestRisk.MEDIUM,
    client,
    analyst: null,
    documents: [{ ...previousDocument }],
  };
  manager.getRepository.mockImplementation(entity => {
    if (entity === CreditRequest) return requests;
    if (entity === Document) return documents;
    if (entity === DocumentType) return documentTypes;
    throw new Error('Unexpected repository');
  });
  requestRepository.manager.transaction.mockImplementation(callback => callback(manager));
  requests.findOne.mockResolvedValue({ id: requestId });
  requests.findOneOrFail.mockResolvedValue(creditRequest);
  requests.save.mockImplementation(async data => data);
  documents.create.mockImplementation(data => data);
  documents.save.mockImplementation(async data => ({ ...data, id: 'new-document' }));
  documentTypes.findOne.mockImplementation(async ({ where }) =>
    [identityType, incomeType].find(type => type.fieldName === where.fieldName) ?? null
  );
});

describe('Request document updates', () => {
  it('adiciona um documento sem perder os anteriores nem alterar o status', async () => {
    const result = await service.execute(requestId, clientId, {
      lastProofOfIncome: { fieldname: 'lastProofOfIncome', buffer: Buffer.from('renda'), originalname: 'renda.PDF' },
    });

    expect(result.documents.map(document => document.id)).toEqual(['previous-document', 'new-document']);
    expect(result.documents[1].fileExtension).toBe('pdf');
    expect(result.request.status).toBe(RequestStatus.PENDING_DOCUMENTATION);
    expect(result.request.risk).toBe(RequestRisk.MEDIUM);
    expect(documents.save).toHaveBeenCalledTimes(1);
    expect(requests.save).toHaveBeenCalledTimes(1);
    expect(requestRepository.manager.transaction).toHaveBeenCalledTimes(1);
    expect(requests.findOne).toHaveBeenCalledWith({
      where: { id: requestId }, lock: { mode: 'pessimistic_write' },
    });
  });

  it('permite um envio parcial quando ainda nao ha anexos', async () => {
    creditRequest.documents = [];
    creditRequest.status = RequestStatus.REQUESTED;
    const result = await service.execute(requestId, clientId, {
      identityDocument: { fieldname: 'identityDocument', buffer: Buffer.from('identidade'), originalname: 'rg.pdf' },
    });

    expect(result.documents).toHaveLength(1);
    expect(result.request.status).toBe(RequestStatus.REQUESTED);
  });

  it('preserva todos os anexos quando nenhum arquivo novo e enviado', async () => {
    const result = await service.execute(requestId, clientId, {});

    expect(result.documents.map(document => document.id)).toEqual(['previous-document']);
    expect(documents.save).not.toHaveBeenCalled();
  });

  it('substitui apenas o tipo reenviado sem modificar o arquivo antigo', async () => {
    const otherDocument = { ...previousDocument, id: 'income-document', documentType: incomeType };
    creditRequest.documents.push(otherDocument);
    const result = await service.execute(requestId, clientId, {
      identityDocument: { fieldname: 'identityDocument', buffer: Buffer.from('nova identidade'), originalname: 'rg-novo.pdf' },
    });

    expect(result.documents.map(document => document.id)).toEqual(['income-document', 'new-document']);
    expect(previousDocument.file.toString()).toBe('identidade anterior');
    expect(documents.create).toHaveBeenCalledWith(expect.objectContaining({ client, documentType: identityType }));
    expect(documents.create.mock.calls[0][0]).not.toHaveProperty('id');
    expect(documents.save).toHaveBeenCalledTimes(1);
  });

  it('nao duplica o mesmo arquivo quando ele e reenviado', async () => {
    const result = await service.execute(requestId, clientId, {
      identityDocument: { fieldname: 'identityDocument', buffer: Buffer.from(previousDocument.file), originalname: 'rg.pdf' },
    });

    expect(result.documents.map(document => document.id)).toEqual(['previous-document']);
    expect(documents.save).not.toHaveBeenCalled();
  });

  it('substitui vinculos antigos duplicados do mesmo tipo por um unico documento', async () => {
    creditRequest.documents.push({ ...previousDocument, id: 'duplicate-document' });
    const result = await service.execute(requestId, clientId, {
      identityDocument: { fieldname: 'identityDocument', buffer: Buffer.from('nova identidade'), originalname: 'novo.pdf' },
    });

    expect(result.documents).toHaveLength(1);
    expect(documents.save).toHaveBeenCalledTimes(1);
  });

  it('bloqueia alteracoes na solicitacao de outro cliente', async () => {
    await expect(service.execute(requestId, 'outro-cliente', {})).rejects.toMatchObject({ statusCode: 403 });
    expect(documents.save).not.toHaveBeenCalled();
    expect(requests.save).not.toHaveBeenCalled();
  });

  it.each([
    RequestStatus.APPROVED,
    RequestStatus.CONTRACTED,
    RequestStatus.REJECTED,
    RequestStatus.CANCELLED,
  ])('bloqueia alteracoes quando o status e %s', async status => {
    creditRequest.status = status;

    await expect(service.execute(requestId, clientId, {})).rejects.toMatchObject({ statusCode: 403 });
    expect(documents.save).not.toHaveBeenCalled();
    expect(requests.save).not.toHaveBeenCalled();
  });

  it('recusa um identificador invalido antes de abrir a transacao', async () => {
    await expect(service.execute('invalido', clientId, {})).rejects.toMatchObject({ statusCode: 400 });
    expect(requestRepository.manager.transaction).not.toHaveBeenCalled();
  });

  it('retorna 404 para solicitacao inexistente', async () => {
    requests.findOne.mockResolvedValue(null);
    await expect(service.execute(requestId, clientId, {})).rejects.toMatchObject({ statusCode: 404 });
    expect(requests.findOneOrFail).not.toHaveBeenCalled();
  });

  it('interrompe o envio quando o tipo de documento nao esta cadastrado', async () => {
    documentTypes.findOne.mockResolvedValue(null);
    await expect(service.execute(requestId, clientId, {
      lastProofOfIncome: { fieldname: 'lastProofOfIncome', buffer: Buffer.from('renda'), originalname: 'renda.pdf' },
    })).rejects.toMatchObject({ statusCode: 500 });
    expect(documents.save).not.toHaveBeenCalled();
    expect(requests.save).not.toHaveBeenCalled();
  });

  it('propaga a falha ao salvar a solicitacao para a transacao ser revertida', async () => {
    requests.save.mockRejectedValue(new Error('Falha ao salvar'));
    await expect(service.execute(requestId, clientId, {
      lastProofOfIncome: { fieldname: 'lastProofOfIncome', buffer: Buffer.from('renda'), originalname: 'renda.pdf' },
    })).rejects.toThrow('Falha ao salvar');
  });
});
