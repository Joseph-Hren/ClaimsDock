'use client';

import { type ReactNode } from 'react';
import styles from './Modal.module.css';

/**
 * Shared shade — one element, not one per layer. Its z-index is set by the
 * caller depending on which layer is currently "active": sitting just below
 * the card when the card is the topmost thing, or just below a sub-overlay
 * (and therefore *above* the card, dimming it) once one opens. This is what
 * keeps a card+overlay stack from double-darkening the way two independent
 * backdrops would.
 */
export function Shade({ z, closing, onClick }: { z: number; closing?: boolean; onClick?: () => void }) {
  return <div className={`${styles.shade} ${closing ? styles.closing : ''}`} style={{ zIndex: z }} onClick={onClick} />;
}

/**
 * Positions whatever's inside it as the centered, animated overlay panel —
 * the claim card, an action-confirm overlay, and the workflow diagram
 * modal all render inside one of these rather than each implementing their
 * own centering/animation. Meant to sit inside a positioned ancestor (see
 * this file's own layout, e.g. Dashboard's .tableRegion), not the page root.
 */
export function ModalLayer({
  /** Stacking order relative to whatever else is layered — the caller
   *  decides this per situation (e.g. above or below the Shade) rather than
   *  ModalLayer assuming a fixed position in the stack. */
  z,
  children,
  /** The wider variant the claim card uses; every other overlay uses the
   *  narrower default. */
  wide = false,
  /** Deny's four-field form only (2026-11-30): sits 56px higher and taller,
   *  bottom edge unchanged. Its "Are you sure?" warning and confirmation
   *  screens keep the standard position, matching every other overlay. */
  raised = false,
  closing = false,
}: {
  z: number;
  children: ReactNode;
  wide?: boolean;
  raised?: boolean;
  closing?: boolean;
}) {
  return (
    <div className={`${styles.layer} ${wide ? styles.layerWide : ''} ${raised ? styles.layerRaised : ''} ${closing ? styles.closing : ''}`} style={{ zIndex: z }}>
      {children}
    </div>
  );
}
