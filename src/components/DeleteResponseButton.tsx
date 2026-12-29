'use client';

import { useState, useTransition } from 'react';
import { deleteResponse } from '../app/results/actions';
import styles from './ResultsView.module.css';

// Delete with an in-page confirm (no browser dialog), 2026-12-28.
export default function DeleteResponseButton({ id, disabled = false }: { id: string; disabled?: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" className={styles.deleteButton} disabled={disabled} onClick={() => setConfirming(true)}>
        Delete response
      </button>
    );
  }

  return (
    <div className={styles.confirmRow} role="group" aria-label="Confirm delete">
      <span className={styles.confirmText}>
        {failed ? "Couldn't delete. Try again?" : 'Delete permanently? This can’t be undone.'}
      </span>
      <button type="button" className={styles.secondaryButton} disabled={pending} onClick={() => setConfirming(false)}>
        Cancel
      </button>
      <button
        type="button"
        className={styles.deleteButton}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            try {
              setFailed(false);
              await deleteResponse(id);
            } catch {
              setFailed(true);
            }
          })
        }
      >
        {pending ? 'Deleting…' : 'Delete'}
      </button>
    </div>
  );
}
