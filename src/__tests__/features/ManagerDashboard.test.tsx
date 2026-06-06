import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material';
import { lightTheme } from '@/theme';
import { ManagerDashboard } from '@/features/Manager/ManagerDashboard';
import { useBalanceStore, useTimeOffRequestStore } from '@/store/timeoff';

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>
    </QueryClientProvider>
  );
}

const mockBalances = [
  {
    employeeId: 'emp_001',
    locationId: 'loc_nyc',
    locationName: 'New York',
    available: 12,
    used: 10,
    pending: 3,
    total: 25,
    lastSyncedAt: '2026-06-01T10:00:00.000Z',
    isStale: false,
  },
  {
    employeeId: 'emp_002',
    locationId: 'loc_sf',
    locationName: 'San Francisco',
    available: 8,
    used: 2,
    pending: 1,
    total: 10,
    lastSyncedAt: '2026-06-01T10:00:00.000Z',
    isStale: false,
  },
];

jest.mock('@/shared/hooks/useTimeOff', () => ({
  useManagerRequests: () => ({
    data: [
      {
        id: 'req_001',
        employeeId: 'emp_001',
        employeeName: 'Alice Johnson',
        locationId: 'loc_nyc',
        locationName: 'New York',
        startDate: '2026-06-12',
        endDate: '2026-06-15',
        days: 4,
        reason: 'Vacation',
        status: 'pending',
        createdAt: '2026-06-01T10:00:00.000Z',
        updatedAt: '2026-06-01T10:00:00.000Z',
      },
      {
        id: 'req_002',
        employeeId: 'emp_002',
        employeeName: 'Bob Smith',
        locationId: 'loc_sf',
        locationName: 'San Francisco',
        startDate: '2026-06-20',
        endDate: '2026-06-22',
        days: 3,
        reason: 'Personal',
        status: 'approved',
        createdAt: '2026-05-28T10:00:00.000Z',
        updatedAt: '2026-05-29T10:00:00.000Z',
      },
    ],
    isLoading: false,
  }),
  useReviewRequest: () => ({
    mutate: jest.fn(),
    isPending: false,
  }),
  useBatchBalances: () => ({
    isLoading: false,
  }),
}));

describe('ManagerDashboard', () => {
  beforeEach(() => {
    useBalanceStore.setState({ balances: mockBalances, isLoading: false, error: null, lastFetchedAt: new Date().toISOString() });
    useTimeOffRequestStore.setState({ requests: [], isLoading: false, error: null });
  });

  it('renders the header with title', () => {
    renderWithProviders(<ManagerDashboard managerId="mgr_001" managerName="Sarah Williams" />);

    expect(screen.getByText('Team Time Off')).toBeInTheDocument();
    expect(screen.getByText(/Manager Portal/i)).toBeInTheDocument();
  });

  it('renders team overview summary cards', () => {
    renderWithProviders(<ManagerDashboard managerId="mgr_001" managerName="Sarah Williams" />);

    expect(screen.getAllByText('Team Members').length).toBeGreaterThan(0);
    expect(screen.getByText('Pending Approval')).toBeInTheDocument();
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
    expect(screen.getByText('Total Days Off')).toBeInTheDocument();
  });

  it('renders the requests table with headers', () => {
    renderWithProviders(<ManagerDashboard managerId="mgr_001" managerName="Sarah Williams" />);

    expect(screen.getByText('Employee')).toBeInTheDocument();
    expect(screen.getByText('Type & Date')).toBeInTheDocument();
    expect(screen.getByText('Duration')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('shows pending requests by default', () => {
    renderWithProviders(<ManagerDashboard managerId="mgr_001" managerName="Sarah Williams" />);

    // Default filter is 'pending', so Alice's request should show
    expect(screen.getAllByText('Alice Johnson').length).toBeGreaterThan(0);
  });

  it('shows approve and deny buttons for pending requests', () => {
    renderWithProviders(<ManagerDashboard managerId="mgr_001" managerName="Sarah Williams" />);

    expect(screen.getByLabelText('Approve')).toBeInTheDocument();
    expect(screen.getByLabelText('Deny')).toBeInTheDocument();
  });

  it('has a search input', () => {
    renderWithProviders(<ManagerDashboard managerId="mgr_001" managerName="Sarah Williams" />);

    expect(screen.getByPlaceholderText('Search requests...')).toBeInTheDocument();
  });
});
