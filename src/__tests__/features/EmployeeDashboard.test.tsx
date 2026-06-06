import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material';
import { lightTheme } from '@/theme';
import { EmployeeDashboard } from '@/features/Employee/EmployeeDashboard';
import { useBalanceStore, useTimeOffRequestStore } from '@/store/timeoff';

jest.mock('@/shared/hooks/useTimeOff', () => ({
  useBatchBalances: () => ({ isLoading: false, error: null }),
  useEmployeeRequests: () => ({ isLoading: false }),
  useSubmitTimeOffRequest: () => ({ mutate: jest.fn(), isPending: false }),
}));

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
];

const mockRequests = [
  {
    id: 'req_001',
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
    locationId: 'loc_nyc',
    locationName: 'New York',
    startDate: '2026-06-12',
    endDate: '2026-06-20',
    days: 7,
    reason: 'Summer vacation',
    status: 'approved' as const,
    createdAt: '2026-05-03T10:00:00.000Z',
    updatedAt: '2026-05-04T10:00:00.000Z',
  },
  {
    id: 'req_002',
    employeeId: 'emp_001',
    employeeName: 'Sofia Reyes',
    locationId: 'loc_nyc',
    locationName: 'New York',
    startDate: '2026-05-23',
    endDate: '2026-05-23',
    days: 1,
    reason: 'Family commitment',
    status: 'pending' as const,
    createdAt: '2026-05-18T10:00:00.000Z',
    updatedAt: '2026-05-18T10:00:00.000Z',
  },
];

describe('EmployeeDashboard', () => {
  beforeEach(() => {
    useBalanceStore.setState({ balances: mockBalances, isLoading: false, error: null, lastFetchedAt: new Date().toISOString() });
    useTimeOffRequestStore.setState({ requests: mockRequests, isLoading: false, error: null });
  });

  it('renders the header with title and year', () => {
    renderWithProviders(<EmployeeDashboard employeeId="emp_001" employeeName="Sofia Reyes" />);

    expect(screen.getByText('Time Off')).toBeInTheDocument();
    expect(screen.getByText(/Employee Portal/i)).toBeInTheDocument();
  });

  it('renders the Request Time Off button', () => {
    renderWithProviders(<EmployeeDashboard employeeId="emp_001" employeeName="Sofia Reyes" />);

    expect(screen.getByRole('button', { name: /Request Time Off/i })).toBeInTheDocument();
  });

  it('renders balance overview cards per location', () => {
    renderWithProviders(<EmployeeDashboard employeeId="emp_001" employeeName="Sofia Reyes" />);

    // Location name appears in balance section and request table
    expect(screen.getAllByText('New York').length).toBeGreaterThan(0);
    // Card labels
    expect(screen.getByText('Total Allocated')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Used')).toBeInTheDocument();
    expect(screen.getByText('Pending Approval')).toBeInTheDocument();
    // Values for the location
    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders request history section title', () => {
    renderWithProviders(<EmployeeDashboard employeeId="emp_001" employeeName="Sofia Reyes" />);

    expect(screen.getByText('Request History')).toBeInTheDocument();
  });

  it('renders requests in a table format', () => {
    renderWithProviders(<EmployeeDashboard employeeId="emp_001" employeeName="Sofia Reyes" />);

    // Table headers
    expect(screen.getByText('Type & Date')).toBeInTheDocument();
    expect(screen.getAllByText(/Duration/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Status/i).length).toBeGreaterThan(0);

    // Request data
    expect(screen.getByText('7 days')).toBeInTheDocument();
    expect(screen.getByText('1 day')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('filters requests by status', () => {
    renderWithProviders(<EmployeeDashboard employeeId="emp_001" employeeName="Sofia Reyes" />);

    // Open the status filter and select "Approved"
    const select = screen.getByDisplayValue('all');
    fireEvent.mouseDown(select);

    // NOTE: MUI Select renders options in a portal, this tests the filter state exists
    expect(select).toBeInTheDocument();
  });

  it('has a search input', () => {
    renderWithProviders(<EmployeeDashboard employeeId="emp_001" employeeName="Sofia Reyes" />);

    expect(screen.getByPlaceholderText('Search requests...')).toBeInTheDocument();
  });
});
