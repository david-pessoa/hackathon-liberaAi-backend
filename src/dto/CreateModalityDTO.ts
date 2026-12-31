export interface ModalityDTO {
  name: string;
  rate: number;
  numberOfInstallments: number;
  installmentOptions?: number[];
  documentTypeIds: string[]
}
