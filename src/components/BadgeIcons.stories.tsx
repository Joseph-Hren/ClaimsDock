import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  CircleDotIcon,
  FilledDotIcon,
  CheckIcon,
  FlagIcon,
  WarningTriangleIcon,
  ExclaimCircleIcon,
  InfoIconGlyph,
  XBoxIcon,
  RecoupArrowIcon,
  AutoApprovedIcon,
  FlaggedIcon,
  RecoupmentIcon,
} from './BadgeIcons';

// Same reasoning as ChromeIcons' own gallery story — these only ever appear
// inside a Badge, recolored via currentColor to match that badge's own
// color token, so the gallery shows them at the badge's real ink color
// rather than in isolation.
const meta: Meta = {
  title: 'Design System/Icons/Badge',
};
export default meta;

type Story = StoryObj;

const ICONS: { name: string; render: () => React.ReactNode }[] = [
  { name: 'CircleDotIcon', render: () => <CircleDotIcon /> },
  { name: 'FilledDotIcon', render: () => <FilledDotIcon /> },
  { name: 'CheckIcon', render: () => <CheckIcon /> },
  { name: 'FlagIcon', render: () => <FlagIcon /> },
  { name: 'WarningTriangleIcon', render: () => <WarningTriangleIcon /> },
  { name: 'ExclaimCircleIcon', render: () => <ExclaimCircleIcon /> },
  { name: 'InfoIconGlyph', render: () => <InfoIconGlyph /> },
  { name: 'XBoxIcon', render: () => <XBoxIcon /> },
  { name: 'RecoupArrowIcon', render: () => <RecoupArrowIcon /> },
  { name: 'AutoApprovedIcon', render: () => <AutoApprovedIcon /> },
  { name: 'FlaggedIcon', render: () => <FlaggedIcon /> },
  { name: 'RecoupmentIcon', render: () => <RecoupmentIcon /> },
];

export const Gallery: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, color: 'var(--ink-primary)' }}>
      {ICONS.map(({ name, render }) => (
        <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 20 }}>{render()}</div>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{name}</span>
        </div>
      ))}
    </div>
  ),
};
