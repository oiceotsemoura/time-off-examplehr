import type { Meta, StoryObj } from '@storybook/react';
import { RequestCard } from './index';
import { TimeOffRequest } from '@/@types';

const meta: Meta<typeof RequestCard> = {
  title: 'Components/RequestCard',
  component: RequestCard,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof RequestCard>;

const baseRequest: TimeOffRequest = {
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

export const Pending: Story = {
  args: {
    request: baseRequest,
    variant: 'employee',
  },
};

export const Approved: Story = {
  args: {
    request: { ...baseRequest, status: 'approved', reviewedBy: 'Sarah Williams', reviewedAt: '2026-06-02T09:00:00.000Z' },
    variant: 'employee',
  },
};

export const Denied: Story = {
  args: {
    request: {
      ...baseRequest,
      status: 'denied',
      reviewedBy: 'Sarah Williams',
      rejectionReason: 'Team coverage insufficient during that period.',
    },
    variant: 'employee',
  },
};

export const OptimisticPending: Story = {
  args: {
    request: { ...baseRequest, status: 'optimistic-pending', id: 'optimistic_123' },
    variant: 'employee',
  },
};

export const RolledBack: Story = {
  args: {
    request: { ...baseRequest, status: 'rolled-back' },
    variant: 'employee',
  },
};

export const Cancelled: Story = {
  args: {
    request: { ...baseRequest, status: 'cancelled' },
    variant: 'employee',
  },
};

export const ManagerViewPending: Story = {
  args: {
    request: baseRequest,
    variant: 'manager',
    onApprove: () => alert('Approved!'),
    onDeny: () => alert('Deny dialog opened'),
  },
};

export const ManagerViewApproved: Story = {
  args: {
    request: { ...baseRequest, status: 'approved' },
    variant: 'manager',
  },
};
