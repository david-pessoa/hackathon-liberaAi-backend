const requestRepository = {
  findOne: jest.fn(), findOneOrFail: jest.fn(), create: jest.fn(), save: jest.fn(),
  manager: { transaction: jest.fn() },
};
const modalityRepository = { findOne: jest.fn() };
const userRepository = { findOne: jest.fn() };
const documentRepository = { create: jest.fn(), save: jest.fn() };
const documentTypeRepository = { findOne: jest.fn() };
const statusHistoryRepository = { create: jest.fn(), save: jest.fn() };

jest.mock('../repositories/RequestRepository', () => ({ requestRepository }));
jest.mock('../repositories/ModalityRepository', () => ({ modalityRepository }));
jest.mock('../repositories/UserRepository', () => ({ userRepository }));
jest.mock('../repositories/DocumentRepository', () => ({ documentRepository }));
jest.mock('../repositories/DocumentTypeRepository', () => ({ documentTypeRepository }));
jest.mock('../repositories/StatusHistoryRepository', () => ({ statusHistoryRepository }));

import { CreateRequestService } from '../services/request/CreateRequestService';
import { ChangeRequestStatusService } from '../services/request/ChangeRequestStatusService';
import { RequestStatus, RequestRisk } from '../types/TablesEnums';

const id = '10743897-803e-496e-9b52-491d9dae8a6b';
const client = {
  id,
  cpf: '12345678901',
  name: 'Cliente',
  email: 'cliente@email.com',
  phone: '11999999999',
  income: 5000,
  lastAccess: new Date(),
  image: null,
  role: { name: 'CLIENT' },
  documents: [],
};
const modality = { id, name: 'Pessoal', rate: 4.5, numberOfInstallments: 14, documentTypes: [] };
const baseRequest = {
  id,
  status: RequestStatus.REQUESTED,
  risk: RequestRisk.LOW,
  value: 1000,
  purpose: 'Reforma',
  createdAt: new Date(),
  client,
  analyst: null,
  modality,
  views: [],
};

beforeEach(() => {
  jest.clearAllMocks();
  requestRepository.findOneOrFail.mockImplementation(() => requestRepository.findOne());
  requestRepository.manager.transaction.mockImplementation(callback => callback({
    getRepository: (entity: { name: string }) => entity.name === 'Request'
      ? requestRepository : statusHistoryRepository,
  }));
});

describe('Request', () => {
  it('exige valor e modalidade válidos', async () => {
    const service = new CreateRequestService();
    await expect(service.execute(id, { value: 0, modalityId: id })).rejects.toMatchObject({
      statusCode: 400,
    });
    await expect(
      service.execute(id, { value: 1000, modalityId: 'invalido' })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('cria solicitação com risco baixo por padrão', async () => {
    modalityRepository.findOne.mockResolvedValue(modality);
    userRepository.findOne.mockResolvedValue(client);
    const created = { ...baseRequest, risk: RequestRisk.LOW };
    requestRepository.create.mockReturnValue(created);
    requestRepository.save.mockResolvedValue(created);
    const result = await new CreateRequestService().execute(id, { value: 1000, modalityId: id });
    expect(requestRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ risk: RequestRisk.LOW, value: 1000 })
    );
    expect(result.request.risk).toBe(RequestRisk.LOW);
  });

  it('exige observação ao rejeitar uma solicitação', async () => {
    requestRepository.findOne.mockResolvedValue(baseRequest);
    userRepository.findOne.mockResolvedValue(client);
    await expect(
      new ChangeRequestStatusService().execute(id, id, {
        status: RequestStatus.REJECTED,
        observation: '',
      })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('não permite cliente alterar status diferente de CANCELLED', async () => {
    requestRepository.findOne.mockResolvedValue(baseRequest);
    userRepository.findOne.mockResolvedValue(client);
    await expect(
      new ChangeRequestStatusService().execute(id, id, {
        status: RequestStatus.UNDER_ANALYSIS,
        observation: '',
      })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('não permite transição a partir de estado final', async () => {
    requestRepository.findOne.mockResolvedValue({
      ...baseRequest,
      status: RequestStatus.CONTRACTED,
    });
    userRepository.findOne.mockResolvedValue({ ...client, role: { name: 'ANALYST' } });
    await expect(
      new ChangeRequestStatusService().execute(id, id, {
        status: RequestStatus.CANCELLED,
        observation: 'Não prosseguir',
      })
    ).rejects.toMatchObject({ statusCode: 403 });
  });
});
