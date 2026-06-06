import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material';
import { lightTheme } from '@/theme';
import HomePage from '@/app/page';
import { useBalanceStore, useTimeOffRequestStore } from '@/store/timeoff';

jest.mock('@/shared/hooks/useTimeOff', () => ({
  useBatchBalances: () => ({ isLoading: false, error: null }),
  useEmployeeRequests: () => ({ isLoading: false }),
  useSubmitTimeOffRequest: () => ({ mutate: jest.fn(), isPending: false }),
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
    ],
    isLoading: false,
  }),
  useReviewRequest: () => ({ mutate: jest.fn(), isPending: false }),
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

describe('HomePage — Sidebar Navigation', () => {
  beforeEach(() => {
    useBalanceStore.setState({ balances: [], isLoading: false, error: null, lastFetchedAt: null });
    useTimeOffRequestStore.setState({ requests: [], isLoading: false, error: null });
  });

  it('renders sidebar with PeopleOS branding', () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByText('PeopleOS')).toBeInTheDocument();
  });

  it('renders all navigation items', () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getAllByText('Time Off').length).toBeGreaterThan(0);
    expect(screen.getByText('Timesheets')).toBeInTheDocument();
    expect(screen.getByText('Schedule')).toBeInTheDocument();
    expect(screen.getByText('Team')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
  });

  it('shows employee dashboard by default (Time Off active)', () => {
    renderWithProviders(<HomePage />);

    // Employee dashboard should be visible
    expect(screen.getByText(/Employee Portal/i)).toBeInTheDocument();
  });

  it('switches to manager dashboard when clicking Team', () => {
    renderWithProviders(<HomePage />);

    fireEvent.click(screen.getByText('Team'));

    expect(screen.getByText(/Manager Portal/i)).toBeInTheDocument();
  });

  it('shows user info at the bottom of the sidebar', () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByText('Sofia Reyes')).toBeInTheDocument();
    expect(screen.getByText('Product Design')).toBeInTheDocument();
  });
});
