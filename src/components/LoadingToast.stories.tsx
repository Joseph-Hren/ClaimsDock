import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LoadingToast, { type ToastKind } from './LoadingToast';

const meta: Meta<typeof LoadingToast> = {
  title: 'Design System/LoadingToast',
  component: LoadingToast,
  args: {
    onDismissed: () => {},
  },
  // The push-down height animation and 0.6s enter delay are real. 'loading'
  // persists indefinitely once shown (no auto-dismiss) — it only exits via
  // onDismissed or by the Replacing story's cover-slide transition below.
  // 'complete' still holds for 10s, then dismisses itself.
  parameters: {
    layout: 'padded',
  },
};
export default meta;

type Story = StoryObj<typeof LoadingToast>;

export const Loading: Story = { args: { kind: 'loading' } };
export const Complete: Story = { args: { kind: 'complete' } };

function ReplacingDemo() {
  // Mirrors Dashboard.tsx's real state shape: a single persistent kind that
  // flips 'loading' -> 'complete' on the same mounted element, which is
  // exactly what LoadingToast reads as "play the cover-slide transition."
  // Flips after 2s here (not a real several-minute Pipeline run) purely so
  // this story is quick to watch.
  const [kind, setKind] = useState<ToastKind>('loading');
  useEffect(() => {
    const t = setTimeout(() => setKind('complete'), 2000);
    return () => clearTimeout(t);
  }, []);
  return <LoadingToast kind={kind} onDismissed={() => {}} />;
}

export const Replacing: Story = {
  render: () => <ReplacingDemo />,
};
