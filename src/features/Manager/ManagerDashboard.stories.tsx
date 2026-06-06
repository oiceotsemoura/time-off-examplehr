import type { Meta, StoryObj } from '@storybook/react';
import { useBalanceStore } from '@/store/timeoff';
import { queryKeys } from '@/shared/hooks/useTimeOff';
import { storyQueryClient } from '../../../.storybook/queryClient';
import { ManagerDashboard } from './ManagerDashboard';

const meta: Meta<typeof ManagerDashboard> = {
  title: 'Features/ManagerDashboard',
  component: ManagerDashboard,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ManagerDashboard>;

const mockBalances = [
  {
    employeeId: 'emp_001',
    locationId: 'loc_nyc',
    locationName: 'New York',
    available: 12,
    used: 10,
    pending: 3,
    total: 25,
    lastSyncedAt: new Date().toISOString(),
    isStale: false,
  },
  {
    employeeId: 'emp_002',
    locationId: 'loc_sf',
    locationName: 'San Francisco',
    available: 8,
    used: 4,
    pending: 1,
    total: 12,
    lastSyncedAt: new Date().toISOString(),
    isStale: false,
  },
  {
    employeeId: 'emp_003',
    locationId: 'loc_london',
    locationName: 'London',
    available: 15,
    used: 5,
    pending: 0,
    total: 20,
    lastSyncedAt: new Date().toISOString(),
    isStale: false,
  },
];

const mockManagerRequests = [
  {
    id: 'req_101',
    employeeId: 'emp_001',
    employeeName: 'Alice Johnson',
    locationId: 'loc_nyc',
    locationName: 'New York',
    startDate: '2026-06-15',
    endDate: '2026-06-20',
    days: 5,
    reason: 'Family vacation',
    status: 'pending' as const,
    createdAt: '2026-06-01T10:00:00.000Z',
    updatedAt: '2026-06-01T10:00:00.000Z',
  },
  {
    id: 'req_102',
    employeeId: 'emp_002',
    employeeName: 'Bob Smith',
    locationId: 'loc_sf',
    locationName: 'San Francisco',
    startDate: '2026-07-01',
    endDate: '2026-07-03',
    days: 3,
    reason: 'Personal day and moving',
    status: 'pending' as const,
    createdAt: '2026-06-02T09:00:00.000Z',
    updatedAt: '2026-06-02T09:00:00.000Z',
  },
  {
    id: 'req_103',
    employeeId: 'emp_003',
    employeeName: 'Carol Davis',
    locationId: 'loc_london',
    locationName: 'London',
    startDate: '2026-05-10',
    endDate: '2026-05-14',
    days: 5,
    reason: 'Conference travel',
    status: 'approved' as const,
    createdAt: '2026-05-01T08:00:00.000Z',
    updatedAt: '2026-05-02T11:00:00.000Z',
  },
];

function seedData(requests: typeof mockManagerRequests, balances = mockBalances) {
  // Populate React Query cache for manager requests (component reads from query data)
  storyQueryClient.setQueryData(queryKeys.managerRequests('mgr_001'), requests);
  storyQueryClient.setQueryData(queryKeys.batchBalances, { balances });

  // Sync Zustand store for balances (team member display)
  useBalanceStore.setState({
    balances,
    isLoading: false,
    error: null,
    lastFetchedAt: new Date().toISOString(),
  });
}

export const Default: Story = {
  args: {
    managerId: 'mgr_001',
    managerName: 'Sarah Williams',
  },
  play: () => {
    seedData(mockManagerRequests);
  },
};

export const EmptyPending: Story = {
  args: {
    managerId: 'mgr_001',
    managerName: 'Sarah Williams',
  },
  play: () => {
    // Only approved/resolved requests — no pending items
    const resolvedOnly = mockManagerRequests.filter((r) => r.status !== 'pending');
    seedData(resolvedOnly);
  },
};

export const Loading: Story = {
  args: {
    managerId: 'mgr_001',
    managerName: 'Sarah Williams',
  },
  play: () => {
    // Remove cached data and start a query that never resolves
    storyQueryClient.removeQueries({ queryKey: queryKeys.managerRequests('mgr_001') });
    storyQueryClient.removeQueries({ queryKey: queryKeys.batchBalances });
    storyQueryClient.fetchQuery({
      queryKey: queryKeys.managerRequests('mgr_001'),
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

export const ManyPending: Story = {
  args: {
    managerId: 'mgr_001',
    managerName: 'Sarah Williams',
  },
  play: () => {
    const manyPending = [
      ...mockManagerRequests,
      {
        id: 'req_104',
        employeeId: 'emp_001',
        employeeName: 'Alice Johnson',
        locationId: 'loc_nyc',
        locationName: 'New York',
        startDate: '2026-08-01',
        endDate: '2026-08-05',
        days: 5,
        reason: 'Summer break',
        status: 'pending' as const,
        createdAt: '2026-06-03T10:00:00.000Z',
        updatedAt: '2026-06-03T10:00:00.000Z',
      },
      {
        id: 'req_105',
        employeeId: 'emp_003',
        employeeName: 'Carol Davis',
        locationId: 'loc_london',
        locationName: 'London',
        startDate: '2026-09-01',
        endDate: '2026-09-05',
        days: 5,
        reason: 'Paternity leave',
        status: 'pending' as const,
        createdAt: '2026-06-04T10:00:00.000Z',
        updatedAt: '2026-06-04T10:00:00.000Z',
      },
    ];
    seedData(manyPending);
  },
};
