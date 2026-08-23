import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Popover from './Popover';
import { InfoIconGlyph } from './BadgeIcons';

const meta: Meta<typeof Popover> = {
  title: 'Design System/Popover',
  component: Popover,
};
export default meta;

type Story = StoryObj<typeof Popover>;

export const HoverTrigger: Story = {
  args: {
    trigger: 'hover',
    label: 'More information',
    content: <div style={{ padding: 12, maxWidth: 220 }}>Popover content — hover, tap, or focus the trigger to open.</div>,
    children: <InfoIconGlyph size={16} />,
  },
};

export const ClickTrigger: Story = {
  args: {
    trigger: 'click',
    label: 'More information',
    content: <div style={{ padding: 12, maxWidth: 220 }}>This variant opens and closes on click instead of hover.</div>,
    children: <InfoIconGlyph size={16} />,
  },
};

export const AlignedRight: Story = {
  args: {
    trigger: 'hover',
    align: 'right',
    label: 'More information',
    content: <div style={{ padding: 12, maxWidth: 220 }}>Anchored from its right edge instead of its left.</div>,
    children: <InfoIconGlyph size={16} />,
  },
};
