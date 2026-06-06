'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Alert,
  Typography,
  Chip,
  CircularProgress,
} from '@mui/material';
import { Balance } from '@/@types';

interface RequestFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    locationId: string;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
  }) => void;
  balances: Balance[];
  isSubmitting?: boolean;
  error?: string | null;
}

function calculateBusinessDays(start: string, end: string): number {
  if (!start || !end) return 0;
  const startDate = new Date(start + 'T00:00:00');
  const endDate = new Date(end + 'T00:00:00');
  if (endDate < startDate) return 0;

  let count = 0;
  const current = new Date(startDate);
  while (current <= endDate) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
}

export function RequestForm({
  open,
  onClose,
  onSubmit,
  balances,
  isSubmitting,
  error,
}: RequestFormProps) {
  const [locationId, setLocationId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  // Auto-select if only one location
  useEffect(() => {
    if (open && balances.length === 1) {
      setLocationId(balances[0].locationId);
    }
  }, [open, balances]);

  const days = useMemo(() => calculateBusinessDays(startDate, endDate), [startDate, endDate]);
  const selectedBalance = balances.find((b) => b.locationId === locationId);
  const hasInsufficientBalance = selectedBalance ? days > selectedBalance.available : false;

  const handleSubmit = () => {
    if (!locationId || !startDate || !endDate || days <= 0) return;
    onSubmit({ locationId, startDate, endDate, days, reason });
    setLocationId('');
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  const handleClose = () => {
    setLocationId('');
    setStartDate('');
    setEndDate('');
    setReason('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Request Time Off</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          {/* Location selector - shown when multiple locations */}
          {balances.length > 1 ? (
            <TextField
              select
              label="Location"
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              fullWidth
              helperText="Select which location to deduct days from"
            >
              {balances.map((b) => (
                <MenuItem key={b.locationId} value={b.locationId}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <span>{b.locationName}</span>
                    <Chip
                      label={`${b.available} days`}
                      size="small"
                      color={b.available > 5 ? 'success' : b.available > 0 ? 'warning' : 'error'}
                      sx={{ ml: 2 }}
                    />
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          ) : selectedBalance && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">Location:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedBalance.locationName}</Typography>
              <Chip
                label={`${selectedBalance.available} days available`}
                size="small"
                color={selectedBalance.available > 5 ? 'success' : selectedBalance.available > 0 ? 'warning' : 'error'}
              />
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              type="date"
              label="Start Date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (!endDate || e.target.value > endDate) {
                  setEndDate(e.target.value);
                }
              }}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              type="date"
              label="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: startDate || undefined },
              }}
              fullWidth
            />
          </Box>

          {days > 0 && selectedBalance && (
            <Alert
              severity={hasInsufficientBalance ? 'error' : 'info'}
              sx={{ py: 0.5 }}
            >
              <Typography variant="body2">
                {hasInsufficientBalance
                  ? `Insufficient balance: requesting ${days} business day${days > 1 ? 's' : ''} but only ${selectedBalance.available} available at ${selectedBalance.locationName}`
                  : `${days} business day${days > 1 ? 's' : ''} will be deducted from ${selectedBalance.locationName} (${selectedBalance.available - days} remaining)`
                }
              </Typography>
            </Alert>
          )}

          <TextField
            label="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            multiline
            rows={3}
            fullWidth
            placeholder="E.g., Family vacation, medical appointment..."
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!locationId || !startDate || !endDate || days <= 0 || hasInsufficientBalance || isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isSubmitting ? 'Submitting...' : `Submit (${days} day${days !== 1 ? 's' : ''})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
