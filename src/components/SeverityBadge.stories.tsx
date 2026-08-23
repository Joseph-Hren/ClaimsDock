import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SeverityBadge } from './Badge';

const meta: Meta<typeof SeverityBadge> = {
  title: 'Design System/Badge/Severity',
  component: SeverityBadge,
  argTypes: {
    severity: { control: 'select', options: ['Low', 'Moderate', 'High', 'Critical'] },
  },
};
export default meta;

type Story = StoryObj<typeof SeverityBadge>;

export const Low: Story = { args: { severity: 'Low' } };
export const Moderate: Story = { args: { severity: 'Moderate' } };
export const High: Story = { args: { severity: 'High' } };
export const Critical: Story = { args: { severity: 'Critical' } };

export const AllSeverities: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
      <SeverityBadge severity="Low" />
      <SeverityBadge severity="Moderate" />
      <SeverityBadge severity="High" />
      <SeverityBadge severity="Critical" />
    </div>
  ),
};
