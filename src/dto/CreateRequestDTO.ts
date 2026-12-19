interface UploadedRequestDocument {
  fieldname: string;
  buffer: Buffer;
  originalname: string;
}

export interface CreateRequestDTO {
  value: number;
  modalityId: string;
  purpose?: string;
  risk?: string;
  identityDocument?: UploadedRequestDocument,
  lastProofOfIncome?: UploadedRequestDocument,
  penultimateProofOfIncome?: UploadedRequestDocument,
  thirdToLastProofOfIncome?: UploadedRequestDocument,
  proofOfAddress?: UploadedRequestDocument,
  bankStatement?: UploadedRequestDocument,
  authorizationForEnrollment?: UploadedRequestDocument,
  vehiclePurchaseProposalOrPriceQuote?: UploadedRequestDocument,
  vehicleDocument?: UploadedRequestDocument,
  upToDatePropertyRegistrationRecord?: UploadedRequestDocument,
  currentIPTUPayment?: UploadedRequestDocument
}