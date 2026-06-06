import type { Meta, StoryObj } from '@storybook/react';
import { DenyDialog } from './index';
import { TimeOffRequest } from '@/@types';

const meta: Meta<typeof DenyDialog> = {
  title: 'Components/DenyDialog',
  component: DenyDialog,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof DenyDialog>;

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

export const Default: Story = {
  args: {
    open: true,
    request: mockRequest,
    onClose: () => {},
    onConfirm: (reason) => console.log('Denied with reason:', reason),
  },
};

export const Processing: Story = {
  args: {
    open: true,
    request: mockRequest,
    onClose: () => {},
    onConfirm: () => {},
    isProcessing: true,
  },
};
