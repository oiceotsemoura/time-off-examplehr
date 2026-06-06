'use client';

import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Skeleton,
  Tooltip,
  IconButton,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Balance } from '@/@types';

interface BalanceCardProps {
  balance: Balance;
  isLoading?: boolean;
  onRefresh?: () => void;
}

export function BalanceCard({ balance, isLoading, onRefresh }: BalanceCardProps) {
  if (isLoading) {
    return (
      <Card sx={{ minWidth: 280 }}>
        <CardContent>
          <Skeleton variant="text" width="60%" height={28} />
          <Skeleton variant="text" width="40%" height={20} />
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <Skeleton variant="rectangular" width={80} height={60} />
            <Skeleton variant="rectangular" width={80} height={60} />
            <Skeleton variant="rectangular" width={80} height={60} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        minWidth: 280,
        position: 'relative',
        border: balance.isStale ? '1px solid' : 'none',
        borderColor: 'warning.main',
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h3" component="h3">
            {balance.locationName}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {balance.isStale && (
              <Tooltip title="Balance may be outdated. Refreshing...">
                <WarningAmberIcon color="warning" fontSize="small" />
              </Tooltip>
            )}
            {onRefresh && (
              <IconButton size="small" onClick={onRefresh} aria-label="Refresh balance">
                <RefreshIcon fontSize="small" />
              </IconButton>
            )}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h2" sx={{ color: 'primary.main', fontWeight: 700 }}>
              {balance.available}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Available
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h2" sx={{ color: 'text.secondary' }}>
              {balance.used}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Used
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h2" sx={{ color: 'warning.main' }}>
              {balance.pending}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Pending
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h2" sx={{ color: 'text.primary' }}>
              {balance.total}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Total
            </Typography>
          </Box>
        </Box>

        {balance.isStale && (
          <Chip
            label="Syncing..."
            size="small"
            color="warning"
            sx={{ mt: 2 }}
          />
        )}

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Last synced: {new Date(balance.lastSyncedAt).toLocaleString()}
        </Typography>
      </CardContent>
    </Card>
  );
}
