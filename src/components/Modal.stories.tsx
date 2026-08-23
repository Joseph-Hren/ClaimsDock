import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Shade, ModalLayer } from './Modal';

// Shade and ModalLayer are layout primitives — position:absolute overlays
// meant to sit inside a positioned ancestor (see each component's own
// comment) — so each story wraps them in a fixed-size relative container to
// give them something real to be positioned against, standing in for
// whatever real screen region they'd normally overlay.
function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', width: 480, height: 320, background: 'var(--bg-page)', overflow: 'hidden' }}>
      {children}
    </div>
  );
}

const meta: Meta = {
  title: 'Design System/Modal',
};
export default meta;

type Story = StoryObj;

export const ShadeOnly: Story = {
  render: () => (
    <Stage>
      <Shade z={20} />
    </Stage>
  ),
};

export const ShadeAndLayer: Story = {
  render: () => (
    <Stage>
      <Shade z={20} />
      <ModalLayer z={30}>
        <div style={{ background: 'var(--bg-surface)', borderRadius: 8, padding: 24 }}>
          Modal content sits here — the same layer every claim card and action overlay renders inside.
        </div>
      </ModalLayer>
    </Stage>
  ),
};

export const WideLayer: Story = {
  render: () => (
    <Stage>
      <Shade z={20} />
      <ModalLayer z={30} wide>
        <div style={{ background: 'var(--bg-surface)', borderRadius: 8, padding: 24 }}>
          The wide variant the Claims Card itself uses.
        </div>
      </ModalLayer>
    </Stage>
  ),
};
