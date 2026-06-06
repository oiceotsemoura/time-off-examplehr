import { HCMBalanceResponse, HCMBatchResponse, HCMWriteResponse, TimeOffRequest } from '@/@types';
import { hcmConfig } from '../config';

class HCMService {
  private async fetch<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new HCMApiError(response.status, error.code || 'UNKNOWN', error.message);
    }

    return response.json();
  }

  // Real-time single balance read
  async getBalance(employeeId: string, locationId: string): Promise<HCMBalanceResponse> {
    return this.fetch<HCMBalanceResponse>(
      `${hcmConfig.endpoints.balance}?employeeId=${employeeId}&locationId=${locationId}`
    );
  }

  // Batch endpoint - all balances (expensive)
  async getBatchBalances(): Promise<HCMBatchResponse> {
    return this.fetch<HCMBatchResponse>(hcmConfig.endpoints.batch);
  }

  // Submit time-off request
  async submitRequest(data: {
    employeeId: string;
    employeeName: string;
    locationId: string;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
  }): Promise<HCMWriteResponse> {
    return this.fetch<HCMWriteResponse>(hcmConfig.endpoints.request, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Get requests for an employee
  async getEmployeeRequests(employeeId: string): Promise<{ requests: TimeOffRequest[] }> {
    return this.fetch<{ requests: TimeOffRequest[] }>(
      `${hcmConfig.endpoints.request}?employeeId=${employeeId}`
    );
  }

  // Get requests for a manager's team
  async getManagerRequests(managerId: string): Promise<{ requests: TimeOffRequest[] }> {
    return this.fetch<{ requests: TimeOffRequest[] }>(
      `${hcmConfig.endpoints.request}?managerId=${managerId}`
    );
  }

  // Approve/deny request
  async reviewRequest(
    requestId: string,
    action: 'approve' | 'deny',
    reviewedBy: string,
    rejectionReason?: string
  ): Promise<{ success: boolean; request: TimeOffRequest }> {
    return this.fetch<{ success: boolean; request: TimeOffRequest }>(
      `${hcmConfig.endpoints.request}/${requestId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ action, reviewedBy, rejectionReason }),
      }
    );
  }

  // Trigger anniversary bonus (for testing/simulation)
  async triggerAnniversaryBonus(
    employeeId: string,
    bonusDays?: number
  ): Promise<{ success: boolean; bonusDays: number }> {
    return this.fetch<{ success: boolean; bonusDays: number }>(
      hcmConfig.endpoints.anniversary,
      {
        method: 'POST',
        body: JSON.stringify({ employeeId, bonusDays }),
      }
    );
  }
}

export class HCMApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = 'HCMApiError';
  }
}

export const hcmService = new HCMService();
