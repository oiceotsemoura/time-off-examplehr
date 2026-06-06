'use client';

import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Tooltip,
  Stack,
  CircularProgress,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import UndoIcon from '@mui/icons-material/Undo';
import { TimeOffRequest, TimeOffRequestStatus } from '@/@types';

interface RequestCardProps {
  request: TimeOffRequest;
  variant?: 'employee' | 'manager';
  onApprove?: (requestId: string) => void;
  onDeny?: (requestId: string) => void;
  isProcessing?: boolean;
}

const STATUS_CONFIG: Record<TimeOffRequestStatus, { color: 'default' | 'primary' | 'success' | 'error' | 'warning' | 'info'; label: string }> = {
  pending: { color: 'warning', label: 'Pending' },
  approved: { color: 'success', label: 'Approved' },
  denied: { color: 'error', label: 'Denied' },
  cancelled: { color: 'default', label: 'Cancelled' },
  'optimistic-pending': { color: 'info', label: 'Submitting...' },
  'rolled-back': { color: 'error', label: 'Failed - Rolled Back' },
};

export function RequestCard({ request, variant = 'employee', onApprove, onDeny, isProcessing }: RequestCardProps) {
  const statusConfig = STATUS_CONFIG[request.status];
  const isOptimistic = request.status === 'optimistic-pending';
  const isRolledBack = request.status === 'rolled-back';

  return (
    <Card
      sx={{
        opacity: isOptimistic ? 0.7 : 1,
        border: isRolledBack ? '1px solid' : 'none',
        borderColor: 'error.main',
        transition: 'all 0.3s ease',
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            {variant === 'manager' && (
              <Typography variant="subtitle2" color="text.secondary">
                {request.employeeName}
              </Typography>
            )}
            <Typography variant="h3" component="h3" sx={{ mb: 0.5 }}>
              {request.days} day{request.days > 1 ? 's' : ''} off
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {request.startDate} → {request.endDate}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {request.locationName}
            </Typography>
            {request.reason && (
              <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                &ldquo;{request.reason}&rdquo;
              </Typography>
            )}
          </Box>

          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <Chip
              label={statusConfig.label}
              color={statusConfig.color}
              size="small"
            />
            {variant === 'manager' && request.status === 'pending' && (
              <>
                {isProcessing ? (
                  <CircularProgress size={20} />
                ) : (
                  <>
                    <Tooltip title="Approve">
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => onApprove?.(request.id)}
                        aria-label="Approve request"
                      >
                        <CheckCircleIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Deny">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onDeny?.(request.id)}
                        aria-label="Deny request"
                      >
                        <CancelIcon />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
              </>
            )}
          </Stack>
        </Box>

        {isRolledBack && (
          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <UndoIcon color="error" fontSize="small" />
            <Typography variant="caption" color="error.main">
              This request failed and was rolled back. Your balance has been restored.
            </Typography>
          </Box>
        )}

        {isOptimistic && (
          <Typography variant="caption" color="info.main" sx={{ mt: 1, display: 'block' }}>
            Processing your request...
          </Typography>
        )}

        {request.rejectionReason && (
          <Typography variant="caption" color="error.main" sx={{ mt: 1, display: 'block' }}>
            Reason: {request.rejectionReason}
          </Typography>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Submitted: {new Date(request.createdAt).toLocaleString()}
        </Typography>
      </CardContent>
    </Card>
  );
}
