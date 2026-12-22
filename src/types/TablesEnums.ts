export enum RequestStatus {
  REQUESTED = 'REQUESTED',
  UNDER_ANALYSIS = 'UNDER_ANALYSIS',
  PENDING_DOCUMENTATION = 'PENDING_DOCUMENTATION',
  APPROVED = 'APPROVED',
  CONTRACTED = 'CONTRACTED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED'
}

export enum RequestRisk {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export const isRequestStatus = (value: string): value is RequestStatus =>
  Object.values(RequestStatus).includes(value as RequestStatus);