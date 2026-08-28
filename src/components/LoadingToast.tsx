'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './LoadingToast.module.css';
import { InfoIconGlyph, AutoApprovedIcon } from './BadgeIcons';

// Timing spec, exact (2026-08-10): 0.6s delay before sliding into view over
// 0.8s, then slides back out over 0.8s. Revised 2026-08-27: 'loading' no
// longer auto-exits on a hold timer (see COMPLETE_HOLD_MS below) — it
// persists until the user dismisses it or Dashboard flips kind to
// 'complete'. That flip, on an already-visible instance, plays the 0.8s
// "covering" transition instead of collapsing and reopening.
const ENTER_DELAY_MS = 600;
const SLIDE_MS = 800;

export type ToastKind = 'loading' | 'complete';
type Phase = 'hidden' | 'visible' | 'covering' | 'exiting';

// 'loading' has no entry — it never auto-exits on its own; see the
// hold-timer effect below, which skips scheduling entirely for that kind.
const COMPLETE_HOLD_MS = 10000;

const COPY: Record<ToastKind, { text: string; Icon: typeof InfoIconGlyph }> = {
  // Icons deliberately reused from real badge usage, not a generic
  // info/check glyph — InfoIconGlyph is the same icon Additional Info
  // Requested's own badge uses; AutoApprovedIcon is the same icon a
  // Resolved-and-auto-approved badge uses. Colors are the toast's own
  // (badge-blue / badge-green tokens), independent of which badge those
  // icons normally appear in.
  loading: { text: 'Pipeline evaluation in progress. Not all claims have finished loading.', Icon: InfoIconGlyph },
  complete: { text: 'Pipeline evaluation complete. All claims have loaded.', Icon: AutoApprovedIcon },
};

function ToastContent({ kind }: { kind: ToastKind }) {
  const { text, Icon } = COPY[kind];
  return (
    <div className={styles.left}>
      <Icon size={16} />
      <p className={styles.message}>{text}</p>
    </div>
  );
}

/**
 * The progressive-loading banner — pushes page content down (a real height
 * transition, not an overlay) rather than floating on top of it. 'loading'
 * shows while a visitor's own load is still partial and stays up
 * indefinitely; 'complete' fires once real completion happens and holds for
 * 10s before sliding out — see Dashboard.tsx for how each is triggered off
 * real progressive-loading state, not a timer.
 *
 * Dashboard renders one persistent element whose `kind` prop flips in place
 * from 'loading' to 'complete' if the loading toast is still visible when
 * completion happens — this component reads that in-place flip as "replace
 * me," and plays a cover-slide transition (green sliding up over the still-
 * visible red) instead of a fresh collapse-and-reopen entrance. If the user
 * already dismissed loading before completion, Dashboard mounts a brand new
 * element instead, which takes the normal standalone entrance below with no
 * special-casing needed here.
 */
export default function LoadingToast({
  kind,
  /** Called once the exit animation finishes — the caller owns whether
   *  that means unmounting this instance or something else. */
  onDismissed,
}: {
  kind: ToastKind;
  onDismissed: () => void;
}) {
  const [phase, setPhase] = useState<Phase>('hidden');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onDismissedRef = useRef(onDismissed);
  onDismissedRef.current = onDismissed;

  useEffect(() => {
    // phase here reflects whatever it was at the render this kind change
    // caused — 'visible' means this same instance was already showing
    // (must have been 'loading', which never auto-exits) and is now being
    // told to become 'complete': replace it, don't collapse and reopen.
    // Deliberately depends only on [kind], not [kind, phase] — the effect
    // should fire exactly once per real kind change, not on every phase
    // transition this same effect (or the hold-timer effect below) causes.
    if (phase === 'visible' && kind === 'complete') {
      setPhase('covering');
      const t = setTimeout(() => setPhase('visible'), SLIDE_MS);
      timers.current.push(t);
      return () => clearTimeout(t);
    }
    setPhase('hidden');
    const enter = setTimeout(() => setPhase('visible'), ENTER_DELAY_MS);
    timers.current = [enter];
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- phase is read as a one-time snapshot at the moment kind changes, not a reactive dependency; only a real kind change should retrigger this.
  }, [kind]);

  useEffect(() => {
    if (phase !== 'visible' || kind === 'loading') return;
    const t = setTimeout(() => setPhase('exiting'), COMPLETE_HOLD_MS);
    timers.current.push(t);
    return () => clearTimeout(t);
  }, [phase, kind]);

  useEffect(() => {
    if (phase !== 'exiting') return;
    const t = setTimeout(() => onDismissedRef.current(), SLIDE_MS);
    timers.current.push(t);
    return () => clearTimeout(t);
  }, [phase]);

  // Skips straight to the exit animation regardless of how long the toast
  // has actually been visible — the hold-duration timer above (if any) is
  // still pending at this point, but its effect's own cleanup (phase
  // changing away from 'visible') cancels it before it can fire.
  function handleClose() {
    timers.current.forEach(clearTimeout);
    setPhase('exiting');
  }

  return (
    <div className={`${styles.wrap} ${phase === 'visible' || phase === 'covering' ? styles.shown : ''}`} role="status">
      {phase === 'covering' ? (
        <div className={styles.coverStage}>
          <div className={`${styles.inner} ${styles.loading} ${styles.coverBase}`}>
            <ToastContent kind="loading" />
          </div>
          <div className={`${styles.inner} ${styles.complete} ${styles.coverIncoming}`}>
            <ToastContent kind="complete" />
          </div>
        </div>
      ) : (
        <div className={`${styles.inner} ${styles[kind]}`}>
          <ToastContent kind={kind} />
          <button className={styles.closeButton} onClick={handleClose} aria-label="Dismiss">
            <span className={styles.closeLabel}>Dismiss</span>
            <span className={styles.closeX}>×</span>
          </button>
        </div>
      )}
    </div>
  );
}
