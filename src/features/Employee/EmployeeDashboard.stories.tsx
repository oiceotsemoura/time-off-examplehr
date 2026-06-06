import type { Meta, StoryObj } from '@storybook/react';
import { useBalanceStore, useTimeOffRequestStore } from '@/store/timeoff';
import { queryKeys } from '@/shared/hooks/useTimeOff';
import { storyQueryClient } from '../../../.storybook/queryClient';
import { EmployeeDashboard } from './EmployeeDashboard';

const meta: Meta<typeof EmployeeDashboard> = {
  title: 'Features/EmployeeDashboard',
  component: EmployeeDashboard,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof EmployeeDashboard>;

const mockBalances = [
  {
    employeeId: 'emp_001',
    locationId: 'loc_nyc',
    locationName: 'Vacation',
    available: 12,
    used: 10,
    pending: 3,
    total: 25,
    lastSyncedAt: new Date().toISOString(),
    isStale: false,
  },
  {
    employeeId: 'emp_001',
    locationId: 'loc_sick',
    locationName: 'Sick Leave',
    available: 8,
    used: 2,
    pending: 0,
    total: 10,
    lastSyncedAt: new Date().toISOString(),
    isStale: false,
  },
];

const mockRequests = [
  {
    id: 'req_001',
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
    locationId: 'loc_nyc',
    locationName: 'Vacation',
    startDate: '2026-06-12',
    endDate: '2026-06-20',
    days: 7,
    reason: 'Summer vacation. Coverage arranged with Lucas.',
    status: 'approved' as const,
    createdAt: '2026-05-03T10:00:00.000Z',
    updatedAt: '2026-05-04T10:00:00.000Z',
  },
  {
    id: 'req_002',
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
    locationId: 'loc_sick',
    locationName: 'Sick Leave',
    startDate: '2026-04-07',
    endDate: '2026-04-08',
    days: 2,
    reason: 'Medical appointment and recovery.',
    status: 'approved' as const,
    createdAt: '2026-04-07T08:00:00.000Z',
    updatedAt: '2026-04-07T10:00:00.000Z',
  },
  {
    id: 'req_003',
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
    locationId: 'loc_personal',
    locationName: 'Personal Day',
    startDate: '2026-05-23',
    endDate: '2026-05-23',
    days: 1,
    reason: 'Family commitment. No coverage needed.',
    status: 'pending' as const,
    createdAt: '2026-05-18T10:00:00.000Z',
    updatedAt: '2026-05-18T10:00:00.000Z',
  },
  {
    id: 'req_004',
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
    locationId: 'loc_nyc',
    locationName: 'Vacation',
    startDate: '2026-08-04',
    endDate: '2026-08-15',
    days: 10,
    reason: 'Summer break. Delegated to Lucas.',
    status: 'pending' as const,
    createdAt: '2026-06-01T10:00:00.000Z',
    updatedAt: '2026-06-01T10:00:00.000Z',
  },
];

function seedData(balances: typeof mockBalances, requests: typeof mockRequests) {
  // Populate React Query cache so hooks return data without fetching
  storyQueryClient.setQueryData(queryKeys.batchBalances, { balances });
  storyQueryClient.setQueryData(queryKeys.employeeRequests('emp_001'), requests);

  // Sync Zustand stores (components read from store after hydration)
  useBalanceStore.setState({
    balances,
    isLoading: false,
    error: null,
    lastFetchedAt: new Date().toISOString(),
  });
  useTimeOffRequestStore.setState({
    requests,
    isLoading: false,
    error: null,
  });
}

export const Default: Story = {
  args: {
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
  },
  play: () => {
    seedData(mockBalances, mockRequests);
  },
};

export const EmptyState: Story = {
  args: {
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
  },
  play: () => {
    seedData(mockBalances, []);
  },
};

export const WithBalanceError: Story = {
  args: {
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
  },
  play: () => {
    // Set query data so it renders with cached data
    storyQueryClient.setQueryData(queryKeys.batchBalances, { balances: mockBalances });
    storyQueryClient.setQueryData(queryKeys.employeeRequests('emp_001'), mockRequests);

    // Force error state on the batch query so component shows the error alert
    const query = storyQueryClient.getQueryCache().find({ queryKey: queryKeys.batchBalances });
    if (query) {
      query.setState({
        ...query.state,
        error: new Error('Network error: failed to fetch balances'),
        status: 'error',
        fetchStatus: 'idle',
        data: { balances: mockBalances },
      });
    }

    // Populate stores with cached data
    useBalanceStore.setState({
      balances: mockBalances,
      isLoading: false,
      error: null,
      lastFetchedAt: new Date().toISOString(),
    });
    useTimeOffRequestStore.setState({
      requests: mockRequests,
      isLoading: false,
      error: null,
    });
  },
};

export const Loading: Story = {
  args: {
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
  },
  play: () => {
    // Remove cached data and start a query that never resolves
    storyQueryClient.removeQueries({ queryKey: queryKeys.batchBalances });
    storyQueryClient.removeQueries({ queryKey: queryKeys.employeeRequests('emp_001') });
    storyQueryClient.fetchQuery({
      queryKey: queryKeys.batchBalances,
      queryFn: () => new Promise(() => {}),
    });

    useBalanceStore.setState({
      balances: [],
      isLoading: true,
      error: null,
      lastFetchedAt: null,
    });
  },
};
