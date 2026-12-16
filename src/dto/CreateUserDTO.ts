// Define o formato dos dados esperados para cadastro de usuário
export interface UploadedUserDocument {
  buffer: Buffer;
  originalname: string;
}

export interface CreateUserDTO {
  cpf: string;
  email: string;
  phone: string;
  name: string;
  password: string;
  income?: number;
  role?: string; // opcional — se não informado, usa REQUESTER por padrão
  image?: Buffer | null;
  identityDocument?: UploadedUserDocument | null;
  lastProofOfIncome?: UploadedUserDocument | null;
  proofOfAddress?: UploadedUserDocument | null;
}
