import express, { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { MulterError } from 'multer';

jest.mock('../middlewares/authMiddleware', () => ({
  authMiddleware: (_request: Request, _response: Response, next: NextFunction) => next(),
  authorizeRoles: () => (_request: Request, _response: Response, next: NextFunction) => next(),
}));

jest.mock('../controllers/RequestController', () => ({
  requestController: {
    list: jest.fn(),
    create: jest.fn(),
    assignAnalystById: jest.fn(),
    changeRequestStatusById: jest.fn(),
    reviewDocument: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getRequestStatusHistoryById: jest.fn(),
  },
}));

jest.mock('../controllers/CommentController', () => ({
  commentController: { create: jest.fn(), list: jest.fn() },
}));

jest.mock('../controllers/UserController', () => ({
  userController: {
    create: jest.fn(),
    list: jest.fn(),
    getUserImage: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('../controllers/DocumentController', () => ({
  documentController: { listUserDocuments: jest.fn(), create: jest.fn() },
}));

import { requestController } from '../controllers/RequestController';
import { userController } from '../controllers/UserController';
import { requestRouter } from '../routes/request.routes';
import { userRouter } from '../routes/user.routes';
import { AppError, errorHandler } from '../middlewares/errorHandler';

// Exercise the real routes and multipart middleware without authentication or database access.
const app = express();
app.use('/requests', requestRouter);
app.use('/users', userRouter);
app.get('/validation-error', (_request, _response, next) => next(new AppError(422, 'Dados invalidos')));
app.get('/multipart-error', (_request, _response, next) => next(new MulterError('LIMIT_FIELD_VALUE')));
app.get('/unexpected-error', (_request, _response, next) => next(new Error('Detalhe interno')));
app.use(errorHandler);

const file = Buffer.from('arquivo de teste');
const pdf = { filename: 'documento.pdf', contentType: 'application/pdf' };
const documentFields = [
  'identityDocument',
  'lastProofOfIncome',
  'penultimateProofOfIncome',
  'thirdToLastProofOfIncome',
  'proofOfAddress',
];

beforeEach(() => {
  const receiveFiles = async (req: Request, res: Response) => {
    res.status(req.method === 'POST' ? 201 : 200).json({ fields: Object.keys(req.files ?? {}) });
  };

  jest.mocked(requestController.create).mockImplementation(receiveFiles);
  jest.mocked(requestController.update).mockImplementation(receiveFiles);
  jest.mocked(userController.create).mockImplementation(receiveFiles);
});

afterEach(() => jest.restoreAllMocks());

describe('Upload', () => {
  it.each(['post', 'patch'] as const)('aceita cinco arquivos no %s de solicitacoes', async (method) => {
    const upload = request(app)[method](method === 'post' ? '/requests' : '/requests/request-id');
    documentFields.forEach((field) => upload.attach(field, file, pdf));

    const response = await upload;

    expect(response.status).toBe(method === 'post' ? 201 : 200);
    expect(response.body.fields).toEqual(documentFields);
  });

  it.each(['post', 'patch'] as const)('retorna 400 ao enviar seis arquivos no %s', async (method) => {
    const upload = request(app)[method](method === 'post' ? '/requests' : '/requests/request-id');
    [...documentFields, 'bankStatement'].forEach((field) => upload.attach(field, file, pdf));

    const response = await upload;

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('5 arquivos');
    expect(requestController.create).not.toHaveBeenCalled();
    expect(requestController.update).not.toHaveBeenCalled();
  });

  it('recusa mais de um arquivo para o mesmo documento', async () => {
    const response = await request(app)
      .post('/requests')
      .attach('identityDocument', file, pdf)
      .attach('identityDocument', file, pdf);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('identityDocument');
    expect(response.body.message).toContain('apenas um arquivo');
    expect(requestController.create).not.toHaveBeenCalled();
  });

  it('recusa um campo de arquivo desconhecido', async () => {
    const response = await request(app).post('/requests').attach('unknownDocument', file, pdf);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('unknownDocument');
    expect(requestController.create).not.toHaveBeenCalled();
  });

  it('retorna 400 para um arquivo maior que 5 MB', async () => {
    const response = await request(app)
      .post('/requests')
      .attach('identityDocument', Buffer.alloc(5 * 1024 * 1024 + 1), pdf);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('5 MB');
    expect(requestController.create).not.toHaveBeenCalled();
  });

  it('mantem a rejeicao de formatos nao permitidos', async () => {
    const response = await request(app)
      .post('/requests')
      .attach('identityDocument', file, { filename: 'arquivo.zip', contentType: 'application/zip' });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('Tipo de arquivo');
    expect(requestController.create).not.toHaveBeenCalled();
  });

  it('mantem o cadastro de usuario com foto e tres documentos', async () => {
    const response = await request(app)
      .post('/users')
      .attach('image', file, { filename: 'foto.png', contentType: 'image/png' })
      .attach('identityDocument', file, pdf)
      .attach('lastProofOfIncome', file, pdf)
      .attach('proofOfAddress', file, pdf);

    expect(response.status).toBe(201);
    expect(response.body.fields).toEqual(['image', 'identityDocument', 'lastProofOfIncome', 'proofOfAddress']);
  });

  it('nao aceita PDF no campo da foto', async () => {
    const response = await request(app).post('/users').attach('image', file, pdf);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('image');
    expect(userController.create).not.toHaveBeenCalled();
  });

  it('preserva o status e a mensagem dos erros de aplicacao', async () => {
    const response = await request(app).get('/validation-error');

    expect(response.status).toBe(422);
    expect(response.body).toEqual({ message: 'Dados invalidos' });
  });

  it('retorna 400 para os demais erros do Multer', async () => {
    const response = await request(app).get('/multipart-error');

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('arquivos enviados');
  });

  it('mantem erros inesperados como 500 sem expor detalhes internos', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const response = await request(app).get('/unexpected-error');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: 'Erro interno do servidor' });
    expect(log).toHaveBeenCalled();
  });
});
