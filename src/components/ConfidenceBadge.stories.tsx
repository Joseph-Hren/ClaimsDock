import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ConfidenceBadge } from './Badge';

const meta: Meta<typeof ConfidenceBadge> = {
  title: 'Design System/Badge/Confidence',
  component: ConfidenceBadge,
  argTypes: {
    confidence: { control: 'select', options: ['High Confidence', 'Confident', 'Suspected', 'Uncertain', null] },
  },
};
export default meta;

type Story = StoryObj<typeof ConfidenceBadge>;

export const HighConfidence: Story = { args: { confidence: 'High Confidence' } };
export const Confident: Story = { args: { confidence: 'Confident' } };
export const Suspected: Story = { args: { confidence: 'Suspected' } };
export const Uncertain: Story = { args: { confidence: 'Uncertain' } };
// complex-math claims carry no confidence tier at all — Call 2 never runs for them.
export const NotApplicable: Story = { args: { confidence: null } };

export const AllConfidenceTiers: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
      <ConfidenceBadge confidence="High Confidence" />
      <ConfidenceBadge confidence="Confident" />
      <ConfidenceBadge confidence="Suspected" />
      <ConfidenceBadge confidence="Uncertain" />
      <ConfidenceBadge confidence={null} />
    </div>
  ),
};
