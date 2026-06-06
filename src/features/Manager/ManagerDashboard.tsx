'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Alert,
  Snackbar,
  CircularProgress,
  IconButton,
  Tooltip,
  TextField,
  Select,
  MenuItem,
  InputAdornment,
  LinearProgress,
  Collapse,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { DenyDialog } from '@/components';
import { useManagerRequests, useReviewRequest, useBatchBalances } from '@/shared/hooks/useTimeOff';
import { useBalanceStore } from '@/store/timeoff';
import { TimeOffRequest, TimeOffRequestStatus } from '@/@types';

interface ManagerDashboardProps {
  managerId: string;
  managerName: string;
}

const STATUS_CONFIG: Record<TimeOffRequestStatus, { color: string; bgColor: string; label: string }> = {
  pending: { color: '#92400e', bgColor: '#fef3c7', label: 'Pending' },
  approved: { color: '#065f46', bgColor: '#d1fae5', label: 'Approved' },
  denied: { color: '#991b1b', bgColor: '#fee2e2', label: 'Denied' },
  cancelled: { color: '#374151', bgColor: '#f3f4f6', label: 'Cancelled' },
  'optimistic-pending': { color: '#1e40af', bgColor: '#dbeafe', label: 'Submitting...' },
  'rolled-back': { color: '#991b1b', bgColor: '#fee2e2', label: 'Failed' },
};

const TAB_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'all', label: 'All requests' },
  { value: 'approved', label: 'Approved' },
  { value: 'denied', label: 'Denied' },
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

export function ManagerDashboard({ managerId, managerName }: ManagerDashboardProps) {
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [denyRequest, setDenyRequest] = useState<TimeOffRequest | null>(null);
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set());
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Data fetching
  const { data: requests = [], isLoading } = useManagerRequests(managerId);
  const { isLoading: balancesLoading } = useBatchBalances();
  const reviewMutation = useReviewRequest();

  // Store
  const allBalances = useBalanceStore((s) => s.balances);

  const pendingRequests = useMemo(() => requests.filter((r) => r.status === 'pending'), [requests]);
  const resolvedRequests = useMemo(() => requests.filter((r) => r.status !== 'pending'), [requests]);

  // Team summary
  const teamSummary = useMemo(() => ({
    totalMembers: new Set(allBalances.map((b) => b.employeeId)).size,
    pendingCount: pendingRequests.length,
    approvedThisMonth: requests.filter((r) => r.status === 'approved').length,
    totalDaysOff: requests.filter((r) => r.status === 'approved').reduce((sum, r) => sum + r.days, 0),
  }), [allBalances, pendingRequests, requests]);

  // Team members grouped
  const teamMembers = useMemo(() => {
    const membersMap = new Map<string, { employeeId: string; name: string; used: number; total: number; requests: TimeOffRequest[] }>();

    // Build from balances
    allBalances.forEach((b) => {
      if (!membersMap.has(b.employeeId)) {
        membersMap.set(b.employeeId, { employeeId: b.employeeId, name: '', used: 0, total: 0, requests: [] });
      }
      const member = membersMap.get(b.employeeId)!;
      member.used += b.used;
      member.total += b.total;
    });

    // Attach requests and name
    requests.forEach((r) => {
      if (!membersMap.has(r.employeeId)) {
        membersMap.set(r.employeeId, { employeeId: r.employeeId, name: r.employeeName, used: 0, total: 0, requests: [] });
      }
      const member = membersMap.get(r.employeeId)!;
      if (!member.name) member.name = r.employeeName;
      member.requests.push(r);
    });

    return Array.from(membersMap.values()).filter((m) => m.name);
  }, [allBalances, requests]);

  const toggleMember = useCallback((employeeId: string) => {
    setExpandedMembers((prev) => {
      const next = new Set(prev);
      if (next.has(employeeId)) next.delete(employeeId);
      else next.add(employeeId);
      return next;
    });
  }, []);

  // Filtered requests
  const filteredRequests = useMemo(() => {
    let list = requests;
    if (activeTab === 'pending') list = pendingRequests;
    else if (activeTab === 'approved') list = requests.filter((r) => r.status === 'approved');
    else if (activeTab === 'denied') list = requests.filter((r) => r.status === 'denied');

    if (searchQuery) {
      list = list.filter((r) =>
        r.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.reason.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return list;
  }, [requests, pendingRequests, activeTab, searchQuery]);

  const handleApprove = useCallback(
    (requestId: string) => {
      setProcessingRequestId(requestId);
      reviewMutation.mutate(
        { requestId, action: 'approve', reviewedBy: managerName, managerId },
        {
          onSuccess: () => {
            setSnackbar({ open: true, message: 'Request approved', severity: 'success' });
            setProcessingRequestId(null);
          },
          onError: () => {
            setSnackbar({ open: true, message: 'Failed to approve. Try again.', severity: 'error' });
            setProcessingRequestId(null);
          },
        }
      );
    },
    [reviewMutation, managerName, managerId]
  );

  const handleDenyConfirm = useCallback(
    (reason: string) => {
      if (!denyRequest) return;
      setProcessingRequestId(denyRequest.id);
      reviewMutation.mutate(
        {
          requestId: denyRequest.id,
          action: 'deny',
          reviewedBy: managerName,
          managerId,
          rejectionReason: reason,
        },
        {
          onSuccess: () => {
            setSnackbar({ open: true, message: 'Request denied', severity: 'success' });
            setDenyRequest(null);
            setProcessingRequestId(null);
          },
          onError: () => {
            setSnackbar({ open: true, message: 'Failed to deny. Try again.', severity: 'error' });
            setProcessingRequestId(null);
          },
        }
      );
    },
    [denyRequest, reviewMutation, managerName, managerId]
  );

  const currentYear = new Date().getFullYear();

  if (isLoading) {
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
            {currentYear} · Manager Portal
          </Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 700, color: '#1a1a1a', lineHeight: 1.1 }}>
            Team Time Off
          </Typography>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Box sx={{ mb: 5 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#888', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 2 }}>
          Team Overview
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
          <Box sx={{ bgcolor: 'white', border: '1px solid #e8e8e8', borderRadius: 2, p: 2.5 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#999', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 1.5 }}>
              Team Members
            </Typography>
            <Typography sx={{ fontSize: 36, fontWeight: 700, color: '#1a1a1a', lineHeight: 1 }}>
              {teamSummary.totalMembers}
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#aaa', mt: 1 }}>Active employees</Typography>
          </Box>
          <Box sx={{ bgcolor: 'white', border: '1px solid #e8e8e8', borderRadius: 2, p: 2.5 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#999', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 1.5 }}>
              Pending Approval
            </Typography>
            <Typography sx={{ fontSize: 36, fontWeight: 700, color: '#d97706', lineHeight: 1 }}>
              {teamSummary.pendingCount}
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#aaa', mt: 1 }}>Awaiting your review</Typography>
            <LinearProgress
              variant="determinate"
              value={teamSummary.pendingCount > 0 ? 100 : 0}
              sx={{ height: 3, borderRadius: 2, mt: 2, bgcolor: '#f0f0f0', '& .MuiLinearProgress-bar': { bgcolor: '#d97706', borderRadius: 2 } }}
            />
          </Box>
          <Box sx={{ bgcolor: 'white', border: '1px solid #e8e8e8', borderRadius: 2, p: 2.5 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#999', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 1.5 }}>
              Approved
            </Typography>
            <Typography sx={{ fontSize: 36, fontWeight: 700, color: '#16a34a', lineHeight: 1 }}>
              {teamSummary.approvedThisMonth}
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#aaa', mt: 1 }}>Requests approved</Typography>
            <LinearProgress
              variant="determinate"
              value={70}
              sx={{ height: 3, borderRadius: 2, mt: 2, bgcolor: '#f0f0f0', '& .MuiLinearProgress-bar': { bgcolor: '#16a34a', borderRadius: 2 } }}
            />
          </Box>
          <Box sx={{ bgcolor: 'white', border: '1px solid #e8e8e8', borderRadius: 2, p: 2.5 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#999', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 1.5 }}>
              Total Days Off
            </Typography>
            <Typography sx={{ fontSize: 36, fontWeight: 700, color: '#1a1a1a', lineHeight: 1 }}>
              {teamSummary.totalDaysOff}
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#aaa', mt: 1 }}>Days approved this period</Typography>
            <LinearProgress
              variant="determinate"
              value={45}
              sx={{ height: 3, borderRadius: 2, mt: 2, bgcolor: '#f0f0f0', '& .MuiLinearProgress-bar': { bgcolor: '#1a1a1a', borderRadius: 2 } }}
            />
          </Box>
        </Box>
      </Box>

      {/* Team Members Collapse */}
      <Box sx={{ mb: 5 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#888', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 2 }}>
          Team Members
        </Typography>
        <Box sx={{ bgcolor: 'white', borderRadius: 2, border: '1px solid #e8e8e8', overflow: 'hidden' }}>
          {teamMembers.length === 0 ? (
            <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
              <Typography sx={{ color: '#aaa', fontSize: 14 }}>No team members found.</Typography>
            </Box>
          ) : (
            teamMembers.map((member, idx) => {
              const isExpanded = expandedMembers.has(member.employeeId);
              const usagePercent = member.total > 0 ? (member.used / member.total) * 100 : 0;
              return (
                <Box key={member.employeeId}>
                  {/* Member Row */}
                  <Box
                    onClick={() => toggleMember(member.employeeId)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      px: 3,
                      py: 2,
                      cursor: 'pointer',
                      borderBottom: idx < teamMembers.length - 1 && !isExpanded ? '1px solid #f0f0f0' : 'none',
                      '&:hover': { bgcolor: '#fafafa' },
                      gap: 2,
                    }}
                  >
                    {isExpanded ? (
                      <KeyboardArrowDownIcon sx={{ fontSize: 18, color: '#888' }} />
                    ) : (
                      <KeyboardArrowRightIcon sx={{ fontSize: 18, color: '#888' }} />
                    )}
                    <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', minWidth: 160 }}>
                      {member.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                      <Typography sx={{ fontSize: 13, color: '#555', fontWeight: 500 }}>
                        {member.used} / {member.total} days
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={usagePercent}
                        sx={{
                          flex: 1,
                          maxWidth: 200,
                          height: 4,
                          borderRadius: 2,
                          bgcolor: '#f0f0f0',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: usagePercent > 80 ? '#d97706' : '#1a1a1a',
                            borderRadius: 2,
                          },
                        }}
                      />
                    </Box>
                    <Typography sx={{ fontSize: 12, color: '#aaa' }}>
                      {member.requests.length} request{member.requests.length !== 1 ? 's' : ''}
                    </Typography>
                  </Box>

                  {/* Expanded Requests */}
                  <Collapse in={isExpanded}>
                    <Box sx={{ bgcolor: '#fafafa', borderTop: '1px solid #f0f0f0', borderBottom: idx < teamMembers.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
                      {member.requests.length === 0 ? (
                        <Box sx={{ px: 5, py: 2 }}>
                          <Typography sx={{ fontSize: 13, color: '#aaa' }}>No requests.</Typography>
                        </Box>
                      ) : (
                        member.requests.map((req) => {
                          const statusConf = STATUS_CONFIG[req.status];
                          return (
                            <Box
                              key={req.id}
                              sx={{
                                display: 'grid',
                                gridTemplateColumns: '2fr 1fr 1fr 1fr',
                                px: 5,
                                py: 1.5,
                                alignItems: 'center',
                                borderBottom: '1px solid #f5f5f5',
                              }}
                            >
                              <Box>
                                <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#1a1a1a' }}>
                                  {req.locationName}
                                </Typography>
                                <Typography sx={{ fontSize: 11, color: '#888' }}>
                                  {formatDateRange(req.startDate, req.endDate)}
                                </Typography>
                              </Box>
                              <Typography sx={{ fontSize: 13, color: '#555' }}>
                                {req.days} day{req.days !== 1 ? 's' : ''}
                              </Typography>
                              <Typography sx={{ fontSize: 12, color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {req.reason || '—'}
                              </Typography>
                              <Box>
                                <Box
                                  sx={{
                                    display: 'inline-block',
                                    px: 1.5,
                                    py: 0.3,
                                    borderRadius: 3,
                                    bgcolor: statusConf.bgColor,
                                    color: statusConf.color,
                                    fontSize: 11,
                                    fontWeight: 600,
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
                  </Collapse>
                </Box>
              );
            })
          )}
        </Box>
      </Box>

      {/* Request List */}
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 2.5 }}>
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#888', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 0.5 }}>
              Requests
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 700, color: '#1a1a1a' }}>
              Team Requests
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
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              sx={{
                borderRadius: 2,
                fontSize: 13,
                bgcolor: 'white',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e8e8e8' },
                minWidth: 140,
              }}
            >
              {TAB_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: 13 }}>{opt.label}</MenuItem>
              ))}
            </Select>
          </Box>
        </Box>

        {/* Table */}
        <Box sx={{ bgcolor: 'white', borderRadius: 2, border: '1px solid #e8e8e8', overflow: 'hidden' }}>
          {/* Table Header */}
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr 2fr 1fr 1fr', px: 3, py: 1.5, borderBottom: '1px solid #e8e8e8' }}>
            {['Employee', 'Type & Date', 'Duration', 'Location', 'Note', 'Status', 'Actions'].map((col) => (
              <Typography key={col} sx={{ fontSize: 11, fontWeight: 600, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {col}
              </Typography>
            ))}
          </Box>

          {/* Table Body */}
          {filteredRequests.length === 0 ? (
            <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
              <Typography sx={{ color: '#aaa', fontSize: 14 }}>No requests found.</Typography>
            </Box>
          ) : (
            filteredRequests.map((request, idx) => {
              const statusConf = STATUS_CONFIG[request.status];
              const isProcessing = processingRequestId === request.id;
              return (
                <Box
                  key={request.id}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1.5fr 1fr 1fr 2fr 1fr 1fr',
                    px: 3,
                    py: 2.5,
                    borderBottom: idx < filteredRequests.length - 1 ? '1px solid #f0f0f0' : 'none',
                    '&:hover': { bgcolor: '#fafafa' },
                    alignItems: 'center',
                  }}
                >
                  {/* Employee */}
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
                      {request.employeeName}
                    </Typography>
                  </Box>

                  {/* Type & Date */}
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#1a1a1a', mb: 0.3 }}>
                      {request.locationName}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#888' }}>
                      {formatDateRange(request.startDate, request.endDate)}
                    </Typography>
                  </Box>

                  {/* Duration */}
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 500, color: '#1a1a1a' }}>
                      {request.days} day{request.days !== 1 ? 's' : ''}
                    </Typography>
                  </Box>

                  {/* Location */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LocationOnIcon sx={{ fontSize: 13, color: '#888' }} />
                    <Typography sx={{ fontSize: 13, color: '#555' }}>{request.locationName}</Typography>
                  </Box>

                  {/* Note */}
                  <Box sx={{ pr: 2, overflow: 'hidden' }}>
                    <Typography sx={{ fontSize: 13, color: '#555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {request.reason || '—'}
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

                  {/* Actions */}
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {request.status === 'pending' && !isProcessing && (
                      <>
                        <Tooltip title="Approve">
                          <IconButton
                            size="small"
                            onClick={() => handleApprove(request.id)}
                            sx={{ color: '#16a34a', '&:hover': { bgcolor: '#d1fae5' } }}
                          >
                            <CheckCircleIcon sx={{ fontSize: 20 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Deny">
                          <IconButton
                            size="small"
                            onClick={() => setDenyRequest(request)}
                            sx={{ color: '#dc2626', '&:hover': { bgcolor: '#fee2e2' } }}
                          >
                            <CancelIcon sx={{ fontSize: 20 }} />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    {isProcessing && <CircularProgress size={18} />}
                  </Box>
                </Box>
              );
            })
          )}
        </Box>
      </Box>

      {/* Deny Dialog */}
      <DenyDialog
        open={!!denyRequest}
        request={denyRequest}
        onClose={() => setDenyRequest(null)}
        onConfirm={handleDenyConfirm}
        isProcessing={reviewMutation.isPending}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
