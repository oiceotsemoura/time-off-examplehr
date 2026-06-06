import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { lightTheme } from '@/theme';
import { BalanceCard } from '@/components/BalanceCard';
import { Balance } from '@/@types';

const mockBalance: Balance = {
  employeeId: 'emp_001',
  locationId: 'loc_nyc',
  locationName: 'New York',
  available: 15,
  used: 5,
  pending: 2,
  total: 20,
  lastSyncedAt: '2026-06-01T10:00:00.000Z',
  isStale: false,
};

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);

describe('BalanceCard', () => {
  it('renders balance values correctly', () => {
    renderWithTheme(<BalanceCard balance={mockBalance} />);

    expect(screen.getByText('New York')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
  });

  it('shows loading skeleton when isLoading is true', () => {
    const { container } = renderWithTheme(<BalanceCard balance={mockBalance} isLoading />);

    // Skeleton elements should be present
    const skeletons = container.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('shows stale warning when balance is stale', () => {
    renderWithTheme(<BalanceCard balance={{ ...mockBalance, isStale: true }} />);

    expect(screen.getByText('Syncing...')).toBeInTheDocument();
  });

  it('shows refresh button when onRefresh is provided', () => {
    const onRefresh = jest.fn();
    renderWithTheme(<BalanceCard balance={mockBalance} onRefresh={onRefresh} />);

    expect(screen.getByLabelText('Refresh balance')).toBeInTheDocument();
  });

  it('does not show refresh button when onRefresh is not provided', () => {
    renderWithTheme(<BalanceCard balance={mockBalance} />);

    expect(screen.queryByLabelText('Refresh balance')).not.toBeInTheDocument();
  });
});
