import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import SlidingToggle, { type ToggleOption } from './SlidingToggle';

const VIEW_OPTIONS: ToggleOption[] = [
  { id: 'quick', label: 'Quick view' },
  { id: 'fields', label: 'All form fields' },
  { id: 'audit', label: 'Audit log' },
];

const meta: Meta<typeof SlidingToggle> = {
  title: 'Design System/SlidingToggle',
  component: SlidingToggle,
};
export default meta;

type Story = StoryObj<typeof SlidingToggle>;

// Interactive by default — the thumb's position is measured off the real
// selected button on mount/change, so a static, non-wired story would just
// show it collapsed with no width until something actually selects an option.
export const ClaimsCardViewToggle: Story = {
  render: function Render() {
    const [selected, setSelected] = useState('quick');
    return <SlidingToggle options={VIEW_OPTIONS} selected={selected} onChange={setSelected} />;
  },
};

export const SmallSize: Story = {
  render: function Render() {
    const [selected, setSelected] = useState('quick');
    return <SlidingToggle options={VIEW_OPTIONS} selected={selected} onChange={setSelected} size="small" />;
  },
};
