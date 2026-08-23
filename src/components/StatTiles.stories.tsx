import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import StatTiles from './StatTiles';
import { sampleClaimRow } from './__fixtures__/sampleClaimRow';

const meta: Meta<typeof StatTiles> = {
  title: 'Claims/StatTiles',
  component: StatTiles,
};
export default meta;

type Story = StoryObj<typeof StatTiles>;

// Only one real claim is available here (the same auto-approved sample
// MiniCard/ClaimsCard use), so most tiles will read 0 or 1 rather than the
// live app's real 132-claim counts — still honest, real data, just a
// smaller slice of it than the full dashboard shows.
export const WithSampleClaim: Story = { args: { rows: [sampleClaimRow] } };

export const Empty: Story = { args: { rows: [] } };
