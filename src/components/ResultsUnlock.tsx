'use client';

import { useActionState } from 'react';
import { unlockResults } from '../app/results/actions';
import { Button } from './Button';
import styles from './ResultsUnlock.module.css';

// One-time key entry for the results page (2026-12-28).
export default function ResultsUnlock() {
  const [state, action, pending] = useActionState(unlockResults, {});
  return (
    <div className={styles.page}>
      <form className={styles.card} action={action}>
        <h1 className={styles.title}>Feedback results</h1>
        <label className={styles.label} htmlFor="results-key">
          Access key
        </label>
        <input
          id="results-key"
          name="key"
          type="password"
          autoComplete="off"
          className={`${styles.input} ${state.error ? styles.inputError : ''}`}
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? 'results-key-error' : undefined}
          required
        />
        {state.error && (
          <p id="results-key-error" className={styles.error} role="alert">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? 'Checking…' : 'Open results'}
        </Button>
      </form>
    </div>
  );
}
