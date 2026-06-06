import { create } from 'zustand';
import { Balance, TimeOffRequest, TimeOffRequestStatus } from '@/@types';

interface BalanceState {
  balances: Balance[];
  isLoading: boolean;
  lastFetchedAt: string | null;
  error: string | null;

  setBalances: (balances: Balance[]) => void;
  updateBalance: (employeeId: string, locationId: string, balance: Partial<Balance>) => void;
  markStale: (employeeId: string, locationId: string) => void;
  markAllStale: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useBalanceStore = create<BalanceState>((set) => ({
  balances: [],
  isLoading: false,
  lastFetchedAt: null,
  error: null,

  setBalances: (balances) =>
    set({ balances, lastFetchedAt: new Date().toISOString(), error: null }),

  updateBalance: (employeeId, locationId, update) =>
    set((state) => ({
      balances: state.balances.map((b) =>
        b.employeeId === employeeId && b.locationId === locationId
          ? { ...b, ...update, isStale: false, lastSyncedAt: new Date().toISOString() }
          : b
      ),
    })),

  markStale: (employeeId, locationId) =>
    set((state) => ({
      balances: state.balances.map((b) =>
        b.employeeId === employeeId && b.locationId === locationId
          ? { ...b, isStale: true }
          : b
      ),
    })),

  markAllStale: () =>
    set((state) => ({
      balances: state.balances.map((b) => ({ ...b, isStale: true })),
    })),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));

interface TimeOffRequestState {
  requests: TimeOffRequest[];
  isLoading: boolean;
  error: string | null;

  setRequests: (requests: TimeOffRequest[]) => void;
  addRequest: (request: TimeOffRequest) => void;
  updateRequestStatus: (requestId: string, status: TimeOffRequestStatus, reviewedBy?: string, rejectionReason?: string) => void;
  rollbackRequest: (requestId: string) => void;
  removeRequest: (requestId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useTimeOffRequestStore = create<TimeOffRequestState>((set) => ({
  requests: [],
  isLoading: false,
  error: null,

  setRequests: (requests) => set({ requests, error: null }),

  addRequest: (request) =>
    set((state) => ({ requests: [request, ...state.requests] })),

  updateRequestStatus: (requestId, status, reviewedBy, rejectionReason) =>
    set((state) => ({
      requests: state.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status,
              reviewedBy,
              rejectionReason,
              reviewedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    })),

  rollbackRequest: (requestId) =>
    set((state) => ({
      requests: state.requests.map((r) =>
        r.id === requestId
          ? { ...r, status: 'rolled-back' as TimeOffRequestStatus, updatedAt: new Date().toISOString() }
          : r
      ),
    })),

  removeRequest: (requestId) =>
    set((state) => ({
      requests: state.requests.filter((r) => r.id !== requestId),
    })),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
