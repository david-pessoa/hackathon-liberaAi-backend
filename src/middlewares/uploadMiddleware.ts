import multer from 'multer';
import { AppError } from './errorHandler';

const allowedDocumentTypes = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'text/csv'
]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 4,
  },
  fileFilter: (_request, file, callback) => {
    // Campos de arquivo opcionais podem chegar como uma parte multipart vazia
    // quando o cliente renderiza o campo, mas nenhum arquivo foi selecionado.
    // Nesse caso, ignore a parte; arquivos reais continuam sendo validados.

    if (file.originalname === 'blob' || file.mimetype === 'text/plain') {
      callback(null, false);
      return;
    }

    const isImage = file.fieldname === 'image';
    const isAllowedType = isImage
      ? file.mimetype === 'image/png' || file.mimetype === 'image/jpeg'
      : allowedDocumentTypes.has(file.mimetype);

    if (!isAllowedType) {
      callback(new AppError(400, `Tipo de arquivo inválido para ${file.fieldname}`));
      return;
    }

    callback(null, true);
  },
});
