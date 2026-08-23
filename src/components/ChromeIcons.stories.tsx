import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  AccountIcon,
  SettingsSlidersIcon,
  MoonIcon,
  SunIcon,
  DiagramIcon,
  KimiIcon,
  ClaudeIcon,
  AnchorLogo,
  SearchIcon,
  ClearIcon,
  ClaimsDockLogo,
} from './ChromeIcons';

// One gallery story rather than one per icon — every icon here is a plain
// currentColor SVG (see this file's own header comment), so the only real
// variation worth showing per-icon is size, which each already exposes as a
// prop. The gallery itself is the useful artifact: every chrome icon next to
// its name, in whatever style/theme the toolbar has selected.
const meta: Meta = {
  title: 'Design System/Icons/Chrome',
};
export default meta;

type Story = StoryObj;

const ICONS: { name: string; render: () => React.ReactNode }[] = [
  { name: 'AccountIcon', render: () => <AccountIcon /> },
  { name: 'SettingsSlidersIcon', render: () => <SettingsSlidersIcon /> },
  { name: 'MoonIcon', render: () => <MoonIcon /> },
  { name: 'SunIcon', render: () => <SunIcon /> },
  { name: 'DiagramIcon', render: () => <DiagramIcon /> },
  { name: 'KimiIcon', render: () => <KimiIcon /> },
  { name: 'ClaudeIcon', render: () => <ClaudeIcon /> },
  { name: 'SearchIcon', render: () => <SearchIcon /> },
  { name: 'ClearIcon', render: () => <ClearIcon /> },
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

export const AnchorLogoMark: Story = {
  render: () => (
    <div style={{ color: 'var(--ink-primary)' }}>
      <AnchorLogo height={32} />
    </div>
  ),
};

export const AnchorLogoShimmer: Story = {
  render: () => (
    <div style={{ color: 'var(--ink-primary)' }}>
      <AnchorLogo height={32} shimmer />
    </div>
  ),
};

export const ClaimsDockLogoMark: Story = {
  render: () => (
    <div style={{ background: 'var(--bg-header)', color: 'var(--masthead-icon)', padding: 16 }}>
      <ClaimsDockLogo height={24} />
    </div>
  ),
};
