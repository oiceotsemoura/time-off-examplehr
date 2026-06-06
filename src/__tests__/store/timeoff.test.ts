import { useBalanceStore, useTimeOffRequestStore } from '@/store/timeoff';
import { act } from '@testing-library/react';

describe('useBalanceStore', () => {
  beforeEach(() => {
    useBalanceStore.setState({
      balances: [],
      isLoading: false,
      lastFetchedAt: null,
      error: null,
    });
  });

  it('sets balances', () => {
    const mockBalances = [
      {
        employeeId: 'emp_001',
        locationId: 'loc_nyc',
        locationName: 'New York',
        available: 15,
        used: 5,
        pending: 0,
        total: 20,
        lastSyncedAt: '2026-01-01',
        isStale: false,
      },
    ];

    act(() => {
      useBalanceStore.getState().setBalances(mockBalances);
    });

    expect(useBalanceStore.getState().balances).toHaveLength(1);
    expect(useBalanceStore.getState().balances[0].available).toBe(15);
  });

  it('updates a specific balance', () => {
    const mockBalances = [
      {
        employeeId: 'emp_001',
        locationId: 'loc_nyc',
        locationName: 'New York',
        available: 15,
        used: 5,
        pending: 0,
        total: 20,
        lastSyncedAt: '2026-01-01',
        isStale: false,
      },
    ];

    act(() => {
      useBalanceStore.getState().setBalances(mockBalances);
      useBalanceStore.getState().updateBalance('emp_001', 'loc_nyc', { available: 13, pending: 2 });
    });

    const updated = useBalanceStore.getState().balances[0];
    expect(updated.available).toBe(13);
    expect(updated.pending).toBe(2);
    expect(updated.isStale).toBe(false);
  });

  it('marks balance as stale', () => {
    const mockBalances = [
      {
        employeeId: 'emp_001',
        locationId: 'loc_nyc',
        locationName: 'New York',
        available: 15,
        used: 5,
        pending: 0,
        total: 20,
        lastSyncedAt: '2026-01-01',
        isStale: false,
      },
    ];

    act(() => {
      useBalanceStore.getState().setBalances(mockBalances);
      useBalanceStore.getState().markStale('emp_001', 'loc_nyc');
    });

    expect(useBalanceStore.getState().balances[0].isStale).toBe(true);
  });

  it('marks all balances as stale', () => {
    const mockBalances = [
      { employeeId: 'emp_001', locationId: 'loc_nyc', locationName: 'New York', available: 15, used: 5, pending: 0, total: 20, lastSyncedAt: '2026-01-01', isStale: false },
      { employeeId: 'emp_001', locationId: 'loc_sf', locationName: 'San Francisco', available: 8, used: 2, pending: 0, total: 10, lastSyncedAt: '2026-01-01', isStale: false },
    ];

    act(() => {
      useBalanceStore.getState().setBalances(mockBalances);
      useBalanceStore.getState().markAllStale();
    });

    expect(useBalanceStore.getState().balances.every((b) => b.isStale)).toBe(true);
  });
});

describe('useTimeOffRequestStore', () => {
  beforeEach(() => {
    useTimeOffRequestStore.setState({
      requests: [],
      isLoading: false,
      error: null,
    });
  });

  it('adds a request', () => {
    act(() => {
      useTimeOffRequestStore.getState().addRequest({
        id: 'req_001',
        employeeId: 'emp_001',
        employeeName: 'Alice',
        locationId: 'loc_nyc',
        locationName: 'New York',
        startDate: '2026-06-10',
        endDate: '2026-06-12',
        days: 3,
        reason: 'Vacation',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });

    expect(useTimeOffRequestStore.getState().requests).toHaveLength(1);
  });

  it('updates request status', () => {
    act(() => {
      useTimeOffRequestStore.getState().addRequest({
        id: 'req_001',
        employeeId: 'emp_001',
        employeeName: 'Alice',
        locationId: 'loc_nyc',
        locationName: 'New York',
        startDate: '2026-06-10',
        endDate: '2026-06-12',
        days: 3,
        reason: 'Vacation',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      useTimeOffRequestStore.getState().updateRequestStatus('req_001', 'approved', 'manager_001');
    });

    expect(useTimeOffRequestStore.getState().requests[0].status).toBe('approved');
    expect(useTimeOffRequestStore.getState().requests[0].reviewedBy).toBe('manager_001');
  });

  it('rolls back a request', () => {
    act(() => {
      useTimeOffRequestStore.getState().addRequest({
        id: 'req_001',
        employeeId: 'emp_001',
        employeeName: 'Alice',
        locationId: 'loc_nyc',
        locationName: 'New York',
        startDate: '2026-06-10',
        endDate: '2026-06-12',
        days: 3,
        reason: 'Vacation',
        status: 'optimistic-pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      useTimeOffRequestStore.getState().rollbackRequest('req_001');
    });

    expect(useTimeOffRequestStore.getState().requests[0].status).toBe('rolled-back');
  });

  it('removes a request', () => {
    act(() => {
      useTimeOffRequestStore.getState().addRequest({
        id: 'req_001',
        employeeId: 'emp_001',
        employeeName: 'Alice',
        locationId: 'loc_nyc',
        locationName: 'New York',
        startDate: '2026-06-10',
        endDate: '2026-06-12',
        days: 3,
        reason: 'Vacation',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      useTimeOffRequestStore.getState().removeRequest('req_001');
    });

    expect(useTimeOffRequestStore.getState().requests).toHaveLength(0);
  });
});
