// Define o formato dos dados esperados para cadastro de usuário
interface UploadedUserDocument {
  buffer: Buffer;
  originalname: string;
}

export interface UploadDocumentDTO {
  documentTypeId: string;
  file: UploadedUserDocument;
}
