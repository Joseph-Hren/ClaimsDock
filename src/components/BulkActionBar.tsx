import { Button } from './Button';
import styles from './BulkActionBar.module.css';
import type { BulkBarState } from '../lib/ui/bulk-actions';

// assets/BulkActionBar-*.svg reference — replaces the list header row while
// any row is selected. Real bulk actions now (2026-08-06, see
// lib/ui/bulk-actions.ts): `state` already reflects exactly one button, a
// sequential queue, or a "nothing available" message, computed once by
// Dashboard from the current selection — this component just renders it.
export default function BulkActionBar({
  count,
  filterLabel,
  state,
  onAction,
  onCancel,
}: {
  count: number;
  /** Set while a stat-tile "Show →" filter is active, e.g. "10 claims suspected of fraud today". */
  filterLabel?: string;
  state: BulkBarState;
  onAction: () => void;
  onCancel: () => void;
}) {
  return (
    <div className={styles.bar}>
      {/* role="status" so screen readers announce the filter/selection as it changes. */}
      <span className={styles.count} role="status">
        {filterLabel ? `Showing ${filterLabel}${count > 0 ? ` · ${count} selected` : ''}` : `${count} selected`}
      </span>
      <div className={styles.actions}>
        {count > 0 &&
          (state.kind === 'none' ? (
            <span className={styles.unavailable}>{state.message}</span>
          ) : (
            <Button kind="primary" onClick={onAction}>
              {state.label}
            </Button>
          ))}
        <Button kind="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
