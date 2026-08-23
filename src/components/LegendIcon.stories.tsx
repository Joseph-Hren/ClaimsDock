import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LegendIcon from './LegendIcon';

const meta: Meta<typeof LegendIcon> = {
  title: 'Design System/LegendIcon',
  component: LegendIcon,
  argTypes: {
    kind: { control: 'select', options: ['status', 'severity', 'confidence'] },
  },
};
export default meta;

type Story = StoryObj<typeof LegendIcon>;

export const StatusKey: Story = { args: { kind: 'status' } };
export const SeverityKey: Story = { args: { kind: 'severity' } };
export const ConfidenceKey: Story = { args: { kind: 'confidence' } };
