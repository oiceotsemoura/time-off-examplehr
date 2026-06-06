import type { Meta, StoryObj } from '@storybook/react';
import { BalanceCard } from './index';
import { Balance } from '@/@types';

const meta: Meta<typeof BalanceCard> = {
  title: 'Components/BalanceCard',
  component: BalanceCard,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof BalanceCard>;

const baseBalance: Balance = {
  employeeId: 'emp_001',
  locationId: 'loc_nyc',
  locationName: 'New York',
  available: 15,
  used: 5,
  pending: 2,
  total: 20,
  lastSyncedAt: new Date().toISOString(),
  isStale: false,
};

export const Default: Story = {
  args: {
    balance: baseBalance,
  },
};

export const Loading: Story = {
  args: {
    balance: baseBalance,
    isLoading: true,
  },
};

export const StaleBalance: Story = {
  args: {
    balance: { ...baseBalance, isStale: true },
  },
};

export const ZeroAvailable: Story = {
  args: {
    balance: { ...baseBalance, available: 0, used: 18, pending: 2 },
  },
};

export const HighPending: Story = {
  args: {
    balance: { ...baseBalance, available: 3, pending: 12 },
  },
};

export const WithRefreshButton: Story = {
  args: {
    balance: baseBalance,
    onRefresh: () => alert('Refreshing...'),
  },
};

export const BalanceRefreshedMidSession: Story = {
  args: {
    balance: {
      ...baseBalance,
      available: 17, // Increased from anniversary bonus
      total: 22,
      lastSyncedAt: new Date(Date.now() - 2000).toISOString(),
      isStale: false,
    },
  },
};
