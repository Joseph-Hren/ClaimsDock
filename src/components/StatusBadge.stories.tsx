import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { StatusBadge } from './Badge';

const meta: Meta<typeof StatusBadge> = {
  title: 'Design System/Badge/Status',
  component: StatusBadge,
  argTypes: {
    status: {
      control: 'select',
      options: [
        'Submitted, no flags',
        'Submitted, flagged',
        'Needs Approval',
        'Additional Info Requested',
        'Denied',
        'Escalated',
        'Resolved',
        'Recoupment Requested',
      ],
    },
  },
};
export default meta;

type Story = StoryObj<typeof StatusBadge>;

export const SubmittedNoFlags: Story = { args: { status: 'Submitted, no flags' } };
export const SubmittedFlagged: Story = { args: { status: 'Submitted, flagged' } };
export const NeedsApproval: Story = { args: { status: 'Needs Approval' } };
export const AdditionalInfoRequested: Story = { args: { status: 'Additional Info Requested' } };
export const Denied: Story = { args: { status: 'Denied' } };
export const Escalated: Story = { args: { status: 'Escalated' } };
export const ResolvedApproved: Story = { args: { status: 'Resolved', isAutoApproved: false } };
export const ResolvedAutoApproved: Story = { args: { status: 'Resolved', isAutoApproved: true } };
export const RecoupmentRequested: Story = { args: { status: 'Recoupment Requested' } };

export const AllStatuses: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
      <StatusBadge status="Submitted, no flags" />
      <StatusBadge status="Submitted, flagged" />
      <StatusBadge status="Needs Approval" />
      <StatusBadge status="Additional Info Requested" />
      <StatusBadge status="Denied" />
      <StatusBadge status="Escalated" />
      <StatusBadge status="Resolved" isAutoApproved={false} />
      <StatusBadge status="Resolved" isAutoApproved={true} />
      <StatusBadge status="Recoupment Requested" />
    </div>
  ),
};
