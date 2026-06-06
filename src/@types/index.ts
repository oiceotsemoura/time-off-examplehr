export interface Employee {
  id: string;
  name: string;
  email: string;
  locationId: string;
  locationName: string;
  managerId: string;
  workAnniversaryDate: string;
}

export interface Balance {
  employeeId: string;
  locationId: string;
  locationName: string;
  available: number;
  used: number;
  pending: number;
  total: number;
  lastSyncedAt: string;
  isStale: boolean;
}

export interface TimeOffRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  locationId: string;
  locationName: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: TimeOffRequestStatus;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export type TimeOffRequestStatus =
  | 'pending'
  | 'approved'
  | 'denied'
  | 'cancelled'
  | 'optimistic-pending'
  | 'rolled-back';

export interface HCMBalanceResponse {
  employeeId: string;
  locationId: string;
  available: number;
  used: number;
  total: number;
  updatedAt: string;
}

export interface HCMBatchResponse {
  balances: HCMBalanceResponse[];
  timestamp: string;
}

export interface HCMError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface HCMWriteResponse {
  success: boolean;
  requestId?: string;
  error?: HCMError;
  balance?: HCMBalanceResponse;
}
