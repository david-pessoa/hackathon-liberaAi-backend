interface UploadedRequestDocument {
  buffer: Buffer;
  originalname: string;
}

export interface CreateRequestDTO {
  value: number;
  modalityId: string;
  purpose?: string;
  risk?: string;
  documents?: UploadedRequestDocument[]
  documentIds?: string[]
}