'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Alert,
} from '@mui/material';
import { useState } from 'react';
import { TimeOffRequest } from '@/@types';

interface DenyDialogProps {
  open: boolean;
  request: TimeOffRequest | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isProcessing?: boolean;
}

export function DenyDialog({ open, request, onClose, onConfirm, isProcessing }: DenyDialogProps) {
  const [reason, setReason] = useState('');

  const handleConfirm = () => {
    onConfirm(reason);
    setReason('');
  };

  if (!request) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Deny Time-Off Request</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Alert severity="warning">
            <Typography variant="body2">
              You are about to deny <strong>{request.employeeName}&apos;s</strong> request for{' '}
              <strong>{request.days} day(s)</strong> ({request.startDate} → {request.endDate}).
            </Typography>
          </Alert>
        </Box>
        <TextField
          label="Reason for denial"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          multiline
          rows={3}
          fullWidth
          placeholder="Please provide a reason..."
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isProcessing}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleConfirm}
          disabled={!reason.trim() || isProcessing}
        >
          {isProcessing ? 'Processing...' : 'Deny Request'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
