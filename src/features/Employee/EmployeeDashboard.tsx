'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Alert,
  Snackbar,
  CircularProgress,
  LinearProgress,
  TextField,
  Select,
  MenuItem,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { RequestForm } from '@/components';
import { useBatchBalances, useEmployeeRequests, useSubmitTimeOffRequest } from '@/shared/hooks/useTimeOff';
import { useBalanceStore, useTimeOffRequestStore } from '@/store/timeoff';
import { TimeOffRequestStatus } from '@/@types';

interface EmployeeDashboardProps {
  employeeId: string;
  employeeName: string;
}

const STATUS_CONFIG: Record<TimeOffRequestStatus, { color: string; bgColor: string; label: string }> = {
  pending: { color: '#92400e', bgColor: '#fef3c7', label: 'Pending' },
  approved: { color: '#065f46', bgColor: '#d1fae5', label: 'Approved' },
  denied: { color: '#991b1b', bgColor: '#fee2e2', label: 'Denied' },
  cancelled: { color: '#374151', bgColor: '#f3f4f6', label: 'Cancelled' },
  'optimistic-pending': { color: '#1e40af', bgColor: '#dbeafe', label: 'Submitting...' },
  'rolled-back': { color: '#991b1b', bgColor: '#fee2e2', label: 'Failed' },
};

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'denied', label: 'Denied' },
  { value: 'cancelled', label: 'Cancelled' },
];

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function formatDateRange(start: string, end: string) {
  try {
    const s = new Date(start);
    const e = new Date(end);
    const sStr = s.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const eStr = e.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${sStr} – ${eStr}`;
  } catch {
    return `${start} – ${end}`;
  }
}

interface BalanceSummaryCardProps {
  label: string;
  value: number;
  subtitle: string;
  color: string;
  progress: number;
  progressColor: string;
}

function BalanceSummaryCard({ label, value, subtitle, color, progress, progressColor }: BalanceSummaryCardProps) {
  const hours = value * 8;
  return (
    <Box sx={{ bgcolor: 'white', border: '1px solid #e8e8e8', borderRadius: 2, p: 2.5 }}>
      <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#999', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 1.5 }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.8, mb: 0.5 }}>
        <Typography sx={{ fontSize: 36, fontWeight: 700, color, lineHeight: 1 }}>
          {value}
        </Typography>
        <Typography sx={{ fontSize: 13, color: '#888' }}>
          days · {hours}h
        </Typography>
      </Box>
      <Typography sx={{ fontSize: 12, color: '#aaa', mb: 2 }}>
        {subtitle}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          height: 3,
          borderRadius: 2,
          bgcolor: '#f0f0f0',
          '& .MuiLinearProgress-bar': { bgcolor: progressColor, borderRadius: 2 },
        }}
      />
    </Box>
  );
}

export function EmployeeDashboard({ employeeId, employeeName }: EmployeeDashboardProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Data fetching
  const { isLoading: balancesLoading, error: balancesError } = useBatchBalances();
  const { isLoading: requestsLoading } = useEmployeeRequests(employeeId);
  const submitMutation = useSubmitTimeOffRequest();

  // Store
  const allBalances = useBalanceStore((s) => s.balances);
  const balances = useMemo(() => allBalances.filter((b) => b.employeeId === employeeId), [allBalances, employeeId]);
  const requests = useTimeOffRequestStore((s) => s.requests);

  // Filtered requests
  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const matchesSearch = !searchQuery ||
        r.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.reason.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [requests, searchQuery, statusFilter]);

  const handleSubmitRequest = useCallback(
    (data: { locationId: string; startDate: string; endDate: string; days: number; reason: string }) => {
      const balance = balances.find((b) => b.locationId === data.locationId);
      submitMutation.mutate(
        {
          employeeId,
          employeeName,
          locationId: data.locationId,
          locationName: balance?.locationName || '',
          startDate: data.startDate,
          endDate: data.endDate,
          days: data.days,
          reason: data.reason,
        },
        {
          onSuccess: (response) => {
            if (response.success && response.balance) {
              setSnackbar({ open: true, message: 'Request submitted successfully!', severity: 'success' });
            } else {
              setSnackbar({ open: true, message: 'Request may have failed. We are verifying...', severity: 'error' });
            }
            setFormOpen(false);
          },
          onError: () => {
            setSnackbar({ open: true, message: 'Failed to submit request. Please try again.', severity: 'error' });
          },
        }
      );
    },
    [employeeId, employeeName, balances, submitMutation]
  );

  const currentYear = new Date().getFullYear();

  if (balancesLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 500, color: '#888', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 0.5 }}>
            {currentYear} · Employee Portal
          </Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 700, color: '#1a1a1a', lineHeight: 1.1 }}>
            Time Off
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setFormOpen(true)}
          disabled={balances.length === 0}
          sx={{
            bgcolor: '#1a1a1a',
            color: 'white',
            borderRadius: 6,
            px: 2.5,
            py: 1,
            textTransform: 'none',
            fontWeight: 500,
            fontSize: 14,
            boxShadow: 'none',
            '&:hover': { bgcolor: '#333', boxShadow: 'none' },
            '&.Mui-disabled': { bgcolor: '#d0d0d0', color: '#999' },
          }}
        >
          Request Time Off
        </Button>
      </Box>

      {balancesError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load balances. Showing cached data.
        </Alert>
      )}

      {/* Balance Overview */}
      {balances.length > 0 && (
        <Box sx={{ mb: 5 }}>
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#888', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 2 }}>
            Balance Overview
          </Typography>
          {balances.map((balance) => (
            <Box key={`${balance.employeeId}-${balance.locationId}`} sx={{ mb: 2.5 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', mb: 1.5 }}>
                {balance.locationName}
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
                <BalanceSummaryCard
                  label="Total Allocated"
                  value={balance.total}
                  subtitle={`Fiscal year ${currentYear}`}
                  color="#1a1a1a"
                  progress={100}
                  progressColor="#1a1a1a"
                />
                <BalanceSummaryCard
                  label="Available"
                  value={balance.available}
                  subtitle="Ready to use"
                  color="#16a34a"
                  progress={balance.total > 0 ? (balance.available / balance.total) * 100 : 0}
                  progressColor="#16a34a"
                />
                <BalanceSummaryCard
                  label="Used"
                  value={balance.used}
                  subtitle="Taken this year"
                  color="#1a1a1a"
                  progress={balance.total > 0 ? (balance.used / balance.total) * 100 : 0}
                  progressColor="#1a1a1a"
                />
                <BalanceSummaryCard
                  label="Pending Approval"
                  value={balance.pending}
                  subtitle="Awaiting manager review"
                  color="#d97706"
                  progress={balance.total > 0 ? (balance.pending / balance.total) * 100 : 0}
                  progressColor="#d97706"
                />
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {/* Request History */}
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 2.5 }}>
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#888', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 0.5 }}>
              My Requests
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 700, color: '#1a1a1a' }}>
              Request History
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Search requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 18, color: '#999' }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: 200,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  fontSize: 13,
                  bgcolor: 'white',
                  '& fieldset': { borderColor: '#e8e8e8' },
                },
              }}
            />
            <Select
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{
                borderRadius: 2,
                fontSize: 13,
                bgcolor: 'white',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e8e8e8' },
                minWidth: 130,
              }}
            >
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: 13 }}>{opt.label}</MenuItem>
              ))}
            </Select>
          </Box>
        </Box>

        {/* Table */}
        <Box sx={{ bgcolor: 'white', borderRadius: 2, border: '1px solid #e8e8e8', overflow: 'hidden' }}>
          {/* Table Header */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 2fr 1fr 1fr', px: 3, py: 1.5, borderBottom: '1px solid #e8e8e8' }}>
            {['Type & Date', 'Duration', 'Location', 'Note', 'Submitted', 'Status'].map((col) => (
              <Typography key={col} sx={{ fontSize: 11, fontWeight: 600, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {col}
              </Typography>
            ))}
          </Box>

          {/* Table Body */}
          {requestsLoading ? (
            <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          ) : filteredRequests.length === 0 ? (
            <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
              <Typography sx={{ color: '#aaa', fontSize: 14 }}>No requests found.</Typography>
            </Box>
          ) : (
            filteredRequests.map((request, idx) => {
              const statusConf = STATUS_CONFIG[request.status];
              return (
                <Box
                  key={request.id}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr 2fr 1fr 1fr',
                    px: 3,
                    py: 2.5,
                    borderBottom: idx < filteredRequests.length - 1 ? '1px solid #f0f0f0' : 'none',
                    '&:hover': { bgcolor: '#fafafa' },
                    alignItems: 'center',
                  }}
                >
                  {/* Type & Date */}
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', mb: 0.3 }}>
                      {request.locationName}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#888' }}>
                      {formatDateRange(request.startDate, request.endDate)}
                    </Typography>
                  </Box>

                  {/* Duration */}
                  <Box>
                    <Typography sx={{ fontSize: 11, color: '#aaa', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', mb: 0.3 }}>Duration</Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 500, color: '#1a1a1a' }}>
                      {request.days} day{request.days !== 1 ? 's' : ''}
                    </Typography>
                  </Box>

                  {/* Location */}
                  <Box>
                    <Typography sx={{ fontSize: 11, color: '#aaa', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', mb: 0.3 }}>Location</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOnIcon sx={{ fontSize: 13, color: '#888' }} />
                      <Typography sx={{ fontSize: 13, color: '#555' }}>{request.locationName}</Typography>
                    </Box>
                  </Box>

                  {/* Note */}
                  <Box sx={{ pr: 2, overflow: 'hidden' }}>
                    <Typography sx={{ fontSize: 11, color: '#aaa', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', mb: 0.3 }}>Note</Typography>
                    <Typography sx={{ fontSize: 13, color: '#555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {request.reason || '—'}
                    </Typography>
                  </Box>

                  {/* Submitted */}
                  <Box>
                    <Typography sx={{ fontSize: 11, color: '#aaa', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', mb: 0.3 }}>Submitted</Typography>
                    <Typography sx={{ fontSize: 13, color: '#555' }}>
                      {formatDate(request.createdAt)}
                    </Typography>
                  </Box>

                  {/* Status */}
                  <Box>
                    <Box
                      sx={{
                        display: 'inline-block',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 3,
                        bgcolor: statusConf.bgColor,
                        color: statusConf.color,
                        fontSize: 12,
                        fontWeight: 600,
                        lineHeight: 1.5,
                      }}
                    >
                      {statusConf.label}
                    </Box>
                  </Box>
                </Box>
              );
            })
          )}
        </Box>
      </Box>

      {/* Request Form Dialog */}
      {balances.length > 0 && (
        <RequestForm
          open={formOpen}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmitRequest}
          balances={balances}
          isSubmitting={submitMutation.isPending}
        />
      )}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
