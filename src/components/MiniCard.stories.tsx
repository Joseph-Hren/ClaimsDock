import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import MiniCard from './MiniCard';
import { sampleClaimRow } from './__fixtures__/sampleClaimRow';

const meta: Meta<typeof MiniCard> = {
  title: 'Claims/MiniCard',
  component: MiniCard,
  args: {
    row: sampleClaimRow,
    onOpenCard: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof MiniCard>;

// A real, auto-approved, low-complexity claim from a live Pipeline run —
// not fabricated data (see src/components/__fixtures__/sampleClaimRow.ts).
export const AutoApprovedClean: Story = {};
