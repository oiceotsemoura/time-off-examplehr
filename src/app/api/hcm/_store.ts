import { Balance, TimeOffRequest, TimeOffRequestStatus } from '@/@types';

// In-memory store for mock HCM data
// This simulates the external HCM system (Workday/SAP)

interface StoredBalance {
  employeeId: string;
  locationId: string;
  locationName: string;
  available: number;
  used: number;
  pending: number;
  total: number;
  lastSyncedAt: string;
}

interface StoredRequest {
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

// Seed data
// Rule: available = total - used - pending
const SEED_BALANCES: StoredBalance[] = [
  {
    employeeId: 'emp_001',
    locationId: 'loc_nyc',
    locationName: 'New York',
    available: 13,
    used: 5,
    pending: 2,
    total: 20,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    employeeId: 'emp_001',
    locationId: 'loc_sf',
    locationName: 'San Francisco',
    available: 8,
    used: 2,
    pending: 0,
    total: 10,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    employeeId: 'emp_002',
    locationId: 'loc_nyc',
    locationName: 'New York',
    available: 12,
    used: 8,
    pending: 0,
    total: 20,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    employeeId: 'emp_002',
    locationId: 'loc_london',
    locationName: 'London',
    available: 17,
    used: 5,
    pending: 3,
    total: 25,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    employeeId: 'emp_003',
    locationId: 'loc_sf',
    locationName: 'San Francisco',
    available: 10,
    used: 5,
    pending: 0,
    total: 15,
    lastSyncedAt: new Date().toISOString(),
  },
  {
    employeeId: 'emp_003',
    locationId: 'loc_nyc',
    locationName: 'New York',
    available: 6,
    used: 2,
    pending: 2,
    total: 10,
    lastSyncedAt: new Date().toISOString(),
  },
];

const SEED_REQUESTS: StoredRequest[] = [
  {
    id: 'req_seed_001',
    employeeId: 'emp_001',
    employeeName: 'Alice Johnson',
    locationId: 'loc_nyc',
    locationName: 'New York',
    startDate: '2026-06-10',
    endDate: '2026-06-11',
    days: 2,
    reason: 'Family event',
    status: 'pending',
    createdAt: '2026-06-01T10:00:00.000Z',
    updatedAt: '2026-06-01T10:00:00.000Z',
  },
  {
    id: 'req_seed_002',
    employeeId: 'emp_001',
    employeeName: 'Alice Johnson',
    locationId: 'loc_sf',
    locationName: 'San Francisco',
    startDate: '2026-07-01',
    endDate: '2026-07-03',
    days: 3,
    reason: 'Conference',
    status: 'approved',
    createdAt: '2026-05-20T09:00:00.000Z',
    updatedAt: '2026-05-22T11:00:00.000Z',
    reviewedBy: 'Sarah Williams',
    reviewedAt: '2026-05-22T11:00:00.000Z',
  },
  {
    id: 'req_seed_003',
    employeeId: 'emp_002',
    employeeName: 'Bob Smith',
    locationId: 'loc_london',
    locationName: 'London',
    startDate: '2026-06-15',
    endDate: '2026-06-17',
    days: 3,
    reason: 'Personal travel',
    status: 'pending',
    createdAt: '2026-06-02T14:30:00.000Z',
    updatedAt: '2026-06-02T14:30:00.000Z',
  },
  {
    id: 'req_seed_004',
    employeeId: 'emp_002',
    employeeName: 'Bob Smith',
    locationId: 'loc_nyc',
    locationName: 'New York',
    startDate: '2026-05-05',
    endDate: '2026-05-09',
    days: 5,
    reason: 'Vacation',
    status: 'approved',
    createdAt: '2026-04-20T10:00:00.000Z',
    updatedAt: '2026-04-22T09:00:00.000Z',
    reviewedBy: 'Sarah Williams',
    reviewedAt: '2026-04-22T09:00:00.000Z',
  },
  {
    id: 'req_seed_005',
    employeeId: 'emp_003',
    employeeName: 'Carol Davis',
    locationId: 'loc_nyc',
    locationName: 'New York',
    startDate: '2026-06-20',
    endDate: '2026-06-21',
    days: 2,
    reason: 'Doctor appointments',
    status: 'pending',
    createdAt: '2026-06-03T08:00:00.000Z',
    updatedAt: '2026-06-03T08:00:00.000Z',
  },
];

// Employee-Manager mapping
const EMPLOYEE_MANAGER_MAP: Record<string, string> = {
  emp_001: 'mgr_001',
  emp_002: 'mgr_001',
  emp_003: 'mgr_002',
};

class BalanceStore {
  private balances: StoredBalance[] = [...SEED_BALANCES];

  getBalance(employeeId: string, locationId: string): (StoredBalance & { isStale: boolean }) | null {
    const balance = this.balances.find(
      (b) => b.employeeId === employeeId && b.locationId === locationId
    );
    if (!balance) return null;
    return { ...balance, isStale: false };
  }

  getAllBalances(): (StoredBalance & { isStale: boolean })[] {
    return this.balances.map((b) => ({ ...b, isStale: false }));
  }

  getByEmployee(employeeId: string): (StoredBalance & { isStale: boolean })[] {
    return this.balances
      .filter((b) => b.employeeId === employeeId)
      .map((b) => ({ ...b, isStale: false }));
  }

  deductBalance(employeeId: string, locationId: string, days: number): void {
    const idx = this.balances.findIndex(
      (b) => b.employeeId === employeeId && b.locationId === locationId
    );
    if (idx !== -1) {
      this.balances[idx] = {
        ...this.balances[idx],
        available: this.balances[idx].available - days,
        pending: this.balances[idx].pending + days,
        lastSyncedAt: new Date().toISOString(),
      };
    }
  }

  approveBalance(employeeId: string, locationId: string, days: number): void {
    const idx = this.balances.findIndex(
      (b) => b.employeeId === employeeId && b.locationId === locationId
    );
    if (idx !== -1) {
      this.balances[idx] = {
        ...this.balances[idx],
        pending: this.balances[idx].pending - days,
        used: this.balances[idx].used + days,
        lastSyncedAt: new Date().toISOString(),
      };
    }
  }

  restoreBalance(employeeId: string, locationId: string, days: number): void {
    const idx = this.balances.findIndex(
      (b) => b.employeeId === employeeId && b.locationId === locationId
    );
    if (idx !== -1) {
      this.balances[idx] = {
        ...this.balances[idx],
        available: this.balances[idx].available + days,
        pending: this.balances[idx].pending - days,
        lastSyncedAt: new Date().toISOString(),
      };
    }
  }

  addBalance(employeeId: string, locationId: string, days: number): void {
    const idx = this.balances.findIndex(
      (b) => b.employeeId === employeeId && b.locationId === locationId
    );
    if (idx !== -1) {
      this.balances[idx] = {
        ...this.balances[idx],
        available: this.balances[idx].available + days,
        total: this.balances[idx].total + days,
        lastSyncedAt: new Date().toISOString(),
      };
    }
  }

  reset(): void {
    this.balances = [...SEED_BALANCES];
  }
}

class RequestStore {
  private requests: StoredRequest[] = [...SEED_REQUESTS];

  getById(id: string): StoredRequest | null {
    return this.requests.find((r) => r.id === id) || null;
  }

  getByEmployee(employeeId: string): StoredRequest[] {
    return this.requests.filter((r) => r.employeeId === employeeId);
  }

  getByManager(managerId: string): StoredRequest[] {
    // Get all employees managed by this manager
    const employeeIds = Object.entries(EMPLOYEE_MANAGER_MAP)
      .filter(([, mgr]) => mgr === managerId)
      .map(([empId]) => empId);
    return this.requests.filter((r) => employeeIds.includes(r.employeeId));
  }

  addRequest(request: StoredRequest): void {
    this.requests.unshift(request);
  }

  updateStatus(
    id: string,
    status: TimeOffRequestStatus,
    reviewedBy?: string,
    rejectionReason?: string
  ): void {
    const idx = this.requests.findIndex((r) => r.id === id);
    if (idx !== -1) {
      this.requests[idx] = {
        ...this.requests[idx],
        status,
        reviewedBy,
        rejectionReason,
        reviewedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
  }

  reset(): void {
    this.requests = [...SEED_REQUESTS];
  }
}

// Singleton instances
let balanceStore: BalanceStore | null = null;
let requestStore: RequestStore | null = null;

export function getBalanceStore(): BalanceStore {
  if (!balanceStore) {
    balanceStore = new BalanceStore();
  }
  return balanceStore;
}

export function getRequestStore(): RequestStore {
  if (!requestStore) {
    requestStore = new RequestStore();
  }
  return requestStore;
}

// Utility: simulate network latency
export async function simulateLatency(minMs: number, maxMs: number): Promise<void> {
  const delay = Math.random() * (maxMs - minMs) + minMs;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

// Utility: random failure simulation
export function shouldSimulateFailure(probability: number): boolean {
  return Math.random() < probability;
}

// Export seed data for tests
export const SEED_DATA = {
  balances: SEED_BALANCES,
  requests: SEED_REQUESTS,
  employeeManagerMap: EMPLOYEE_MANAGER_MAP,
};
