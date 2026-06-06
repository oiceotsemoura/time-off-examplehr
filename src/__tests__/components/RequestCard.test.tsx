import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { lightTheme } from '@/theme';
import { RequestCard } from '@/components/RequestCard';
import { TimeOffRequest } from '@/@types';

const mockRequest: TimeOffRequest = {
  id: 'req_001',
  employeeId: 'emp_001',
  employeeName: 'Alice Johnson',
  locationId: 'loc_nyc',
  locationName: 'New York',
  startDate: '2026-06-10',
  endDate: '2026-06-12',
  days: 3,
  reason: 'Family vacation',
  status: 'pending',
  createdAt: '2026-06-01T10:00:00.000Z',
  updatedAt: '2026-06-01T10:00:00.000Z',
};

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);

describe('RequestCard', () => {
  it('renders request info correctly', () => {
    renderWithTheme(<RequestCard request={mockRequest} />);

    expect(screen.getByText('3 days off')).toBeInTheDocument();
    expect(screen.getByText('2026-06-10 → 2026-06-12')).toBeInTheDocument();
    expect(screen.getByText('New York')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('shows employee name in manager variant', () => {
    renderWithTheme(<RequestCard request={mockRequest} variant="manager" />);

    expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
  });

  it('shows approve/deny buttons in manager variant for pending requests', () => {
    renderWithTheme(
      <RequestCard
        request={mockRequest}
        variant="manager"
        onApprove={() => {}}
        onDeny={() => {}}
      />
    );

    expect(screen.getByLabelText('Approve request')).toBeInTheDocument();
    expect(screen.getByLabelText('Deny request')).toBeInTheDocument();
  });

  it('does not show approve/deny for non-pending requests', () => {
    renderWithTheme(
      <RequestCard
        request={{ ...mockRequest, status: 'approved' }}
        variant="manager"
        onApprove={() => {}}
        onDeny={() => {}}
      />
    );

    expect(screen.queryByLabelText('Approve request')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Deny request')).not.toBeInTheDocument();
  });

  it('shows optimistic state message', () => {
    renderWithTheme(<RequestCard request={{ ...mockRequest, status: 'optimistic-pending' }} />);

    expect(screen.getByText('Submitting...')).toBeInTheDocument();
    expect(screen.getByText('Processing your request...')).toBeInTheDocument();
  });

  it('shows rolled-back state with error message', () => {
    renderWithTheme(<RequestCard request={{ ...mockRequest, status: 'rolled-back' }} />);

    expect(screen.getByText('Failed - Rolled Back')).toBeInTheDocument();
    expect(screen.getByText(/balance has been restored/i)).toBeInTheDocument();
  });

  it('shows rejection reason when denied', () => {
    renderWithTheme(
      <RequestCard
        request={{ ...mockRequest, status: 'denied', rejectionReason: 'Team coverage issue' }}
      />
    );

    expect(screen.getByText('Reason: Team coverage issue')).toBeInTheDocument();
  });
});
