const requestRepository = {
  findOne: jest.fn(), findOneOrFail: jest.fn(), save: jest.fn(),
  manager: { transaction: jest.fn() },
};
const userRepository = { findOne: jest.fn() };
const statusHistoryRepository = { find: jest.fn(), create: jest.fn(), save: jest.fn() };
jest.mock('../repositories/RequestRepository', () => ({ requestRepository }));
jest.mock('../repositories/UserRepository', () => ({ userRepository }));
jest.mock('../repositories/StatusHistoryRepository', () => ({ statusHistoryRepository }));

import { ChangeRequestStatusService } from '../services/request/ChangeRequestStatusService';
import { GetStatusHistoryService } from '../services/request/GetStatusHistoryService';
import { RequestStatus } from '../types/TablesEnums';

const id = '10743897-803e-496e-9b52-491d9dae8a6b';
const analyst = {
  id,
  cpf: '12345678901',
  name: 'Analista',
  email: 'analista@email.com',
  phone: '11999999999',
  income: null,
  lastAccess: new Date(),
  image: null,
  role: { name: 'ANALYST' },
};
const request = {
  id,
  status: RequestStatus.REQUESTED,
  risk: 'LOW',
  value: 1000,
  purpose: 'Teste',
  client: { ...analyst, role: { name: 'CLIENT' } },
  analyst: null,
  modality: {},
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

describe('StatusHistory', () => {
  it('registra status anterior, novo status, autor e observação', async () => {
    requestRepository.findOne.mockResolvedValue(request);
    userRepository.findOne.mockResolvedValue(analyst);
    const history = {};
    statusHistoryRepository.create.mockReturnValue(history);
    statusHistoryRepository.save.mockResolvedValue(history);
    await new ChangeRequestStatusService().execute(id, id, {
      status: RequestStatus.UNDER_ANALYSIS,
      observation: '',
    });
    expect(statusHistoryRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        previousStatus: RequestStatus.REQUESTED,
        newStatus: RequestStatus.UNDER_ANALYSIS,
        changedBy: analyst,
        request,
      })
    );
    expect(statusHistoryRepository.save).toHaveBeenCalledWith(history);
  });

  it('retorna o histórico ordenado pelo repositório', async () => {
    const history = [
      {
        id,
        createdAt: new Date(),
        observation: 'ok',
        previousStatus: RequestStatus.REQUESTED,
        newStatus: RequestStatus.REJECTED,
        changedBy: analyst,
      },
    ];
    statusHistoryRepository.find.mockResolvedValue(history);
    const result = await new GetStatusHistoryService().execute(id);
    expect(result[0]).toMatchObject({
      id,
      newStatus: RequestStatus.REJECTED,
      changedBy: { id, role: 'ANALYST' },
    });
    expect(statusHistoryRepository.find).toHaveBeenCalledWith(
      expect.objectContaining({ order: { createdAt: 'DESC' } })
    );
  });

  it('valida o identificador da solicitação', async () => {
    await expect(new GetStatusHistoryService().execute('invalido')).rejects.toMatchObject({
      statusCode: 400,
    });
  });
});
