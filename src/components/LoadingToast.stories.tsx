import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LoadingToast from './LoadingToast';

const meta: Meta<typeof LoadingToast> = {
  title: 'Design System/LoadingToast',
  component: LoadingToast,
  args: {
    onDismissed: () => {},
  },
  // The push-down height animation and 0.6s enter delay are real — give the
  // canvas some room, and note it plays its own timed lifecycle (visible for
  // 12s/10s, then dismisses itself) rather than staying static.
  parameters: {
    layout: 'padded',
  },
};
export default meta;

type Story = StoryObj<typeof LoadingToast>;

export const Loading: Story = { args: { kind: 'loading' } };
export const Complete: Story = { args: { kind: 'complete' } };
