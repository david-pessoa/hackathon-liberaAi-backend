import { RequestStatus } from "../types/TablesEnums";

export interface ChangeRequestStatusDTO {
  status: RequestStatus
  observation: string
}