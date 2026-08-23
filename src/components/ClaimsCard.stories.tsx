import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import ClaimsCard from './ClaimsCard';
import { sampleClaimRow } from './__fixtures__/sampleClaimRow';

const meta: Meta<typeof ClaimsCard> = {
  title: 'Claims/ClaimsCard',
  component: ClaimsCard,
  args: {
    row: sampleClaimRow,
    onClose: () => {},
    onRequestAction: () => {},
    onOpenLinkedClaim: () => {},
  },
  // The card is normally viewed inside Modal's overlay/shade layer, on a
  // dark backdrop — a plain padded canvas here instead, since that chrome
  // belongs to Dashboard's own modal wiring, not the card itself.
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof ClaimsCard>;

// A real, auto-approved, low-complexity claim from a live Pipeline run —
// not fabricated data (see src/components/__fixtures__/sampleClaimRow.ts).
// Opens on the Quick view tab by default; the toggle switches to All form
// fields / Audit log live, same as in the real app.
export const AutoApprovedClean: Story = {};
