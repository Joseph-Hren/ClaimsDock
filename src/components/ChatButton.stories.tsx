import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import ChatButton from './ChatButton';

const meta: Meta<typeof ChatButton> = {
  title: 'Design System/ChatButton',
  component: ChatButton,
  args: { 'aria-label': 'Ask Anchor' },
};
export default meta;

type Story = StoryObj<typeof ChatButton>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
