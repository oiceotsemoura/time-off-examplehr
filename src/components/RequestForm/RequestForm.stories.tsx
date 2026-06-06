import type { Meta, StoryObj } from '@storybook/react';
import { RequestForm } from './index';
import { Balance } from '@/@types';

const meta: Meta<typeof RequestForm> = {
  title: 'Components/RequestForm',
  component: RequestForm,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof RequestForm>;

const mockBalances: Balance[] = [
  {
    employeeId: 'emp_001',
    locationId: 'loc_nyc',
    locationName: 'New York',
    available: 13,
    used: 5,
    pending: 2,
    total: 20,
    lastSyncedAt: new Date().toISOString(),
    isStale: false,
  },
  {
    employeeId: 'emp_001',
    locationId: 'loc_sf',
    locationName: 'San Francisco',
    available: 8,
    used: 2,
    pending: 0,
    total: 10,
    lastSyncedAt: new Date().toISOString(),
    isStale: false,
  },
];

export const Default: Story = {
  args: {
    open: true,
    onClose: () => {},
    onSubmit: (data) => console.log('Submitted:', data),
    balances: mockBalances,
  },
};

export const SingleLocation: Story = {
  args: {
    open: true,
    onClose: () => {},
    onSubmit: (data) => console.log('Submitted:', data),
    balances: [mockBalances[0]],
  },
};

export const Submitting: Story = {
  args: {
    open: true,
    onClose: () => {},
    onSubmit: () => {},
    balances: mockBalances,
    isSubmitting: true,
  },
};

export const WithError: Story = {
  args: {
    open: true,
    onClose: () => {},
    onSubmit: () => {},
    balances: mockBalances,
    error: 'HCM rejected the request: insufficient balance.',
  },
};

export const LowBalance: Story = {
  args: {
    open: true,
    onClose: () => {},
    onSubmit: () => {},
    balances: [{ ...mockBalances[0], available: 2, used: 16, pending: 2 }],
  },
};
