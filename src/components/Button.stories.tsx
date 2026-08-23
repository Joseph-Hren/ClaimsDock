import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Design System/Button',
  component: Button,
  argTypes: {
    kind: {
      control: 'select',
      options: ['primary', 'secondary', 'primary-warning', 'secondary-warning'],
    },
  },
  args: {
    children: 'Approve',
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { kind: 'primary' } };
export const Secondary: Story = { args: { kind: 'secondary', children: 'Cancel' } };
export const PrimaryWarning: Story = { args: { kind: 'primary-warning', children: 'Deny' } };
export const SecondaryWarning: Story = { args: { kind: 'secondary-warning', children: 'Deny' } };
export const Disabled: Story = { args: { kind: 'primary', disabled: true } };
