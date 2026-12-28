import { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';

export class AppError extends Error {
  statusCode: number;
  message: string;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.message = message;
  }
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
) {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      message: error.message,
    });
  }

  if (error instanceof MulterError) {
    let message = 'Não foi possível processar os arquivos enviados.';

    switch (error.code) {
      case 'LIMIT_FILE_COUNT':
        message = 'Quantidade máxima de arquivos excedida. Envie no máximo 5 arquivos por requisição.';
        break;
      case 'LIMIT_FILE_SIZE':
        message = 'Arquivo muito grande. O tamanho máximo permitido é de 5 MB por arquivo.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = `Campo de arquivo inválido ou repetido${error.field ? `: ${error.field}` : ''}. Envie apenas um arquivo por campo permitido.`;
        break;
    }

    return response.status(400).json({ message });
  }

  console.error('Erro inesperado:', error);
  return response.status(500).json({
    message: 'Erro interno do servidor',
  });
}
