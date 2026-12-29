'use client';

import { useId, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { readActivity } from '../lib/study/activity-log';
import { summarizeVisit } from '../lib/study/feedback-summary';
import type { StudyRole } from '../lib/study/study-role';
import type { AssignedClaim } from '../lib/study/assigned-claim';
import { EMPTY_DRAFT, TRUST_OPTIONS, type FeedbackDraft } from '../lib/study/feedback-response';
import styles from './FeedbackForm.module.css';

// The practitioner feedback form (2026-12-01) — see CLAUDE-feedback.md.
// The visit's activity log answers "what did they do", so the form asks
// only why, and what they think. Questions about the assigned claim branch
// on what actually happened to it. Only job title is required.
//
// Submit posts to /api/feedback, which validates and saves to Blob. The
// draft is kept until the save succeeds, so a failed send can be retried.

const NO_ACTION_REASONS = [
  'I needed more information',
  "I wasn't sure what to do",
  "I didn't agree with the options",
  'I was just exploring',
  'Other',
];

function draftKey(role: StudyRole): string {
  return `claimsdock:study-draft:${role}`;
}

function loadDraft(role: StudyRole): FeedbackDraft {
  try {
    const raw = sessionStorage.getItem(draftKey(role));
    return raw ? { ...EMPTY_DRAFT, ...(JSON.parse(raw) as Partial<FeedbackDraft>) } : EMPTY_DRAFT;
  } catch {
    return EMPTY_DRAFT;
  }
}

function saveDraft(role: StudyRole, draft: FeedbackDraft | null): void {
  try {
    if (draft) sessionStorage.setItem(draftKey(role), JSON.stringify(draft));
    else sessionStorage.removeItem(draftKey(role));
  } catch {
    // Storage blocked: the draft just doesn't survive a reload.
  }
}

export default function FeedbackForm({
  role,
  assigned,
  onClose,
}: {
  role: StudyRole;
  assigned: AssignedClaim;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<FeedbackDraft>(() => loadDraft(role));
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const [jobTitleMissing, setJobTitleMissing] = useState(false);
  // Read once per opening of the form; the tester can't act on claims while
  // it's open.
  const [summary] = useState(() => summarizeVisit(readActivity(role), assigned.claim));

  function set<K extends keyof FeedbackDraft>(field: K, value: FeedbackDraft[K]) {
    const next = { ...draft, [field]: value };
    setDraft(next);
    saveDraft(role, next);
    if (field === 'jobTitle' && value.trim()) setJobTitleMissing(false);
  }

  async function submit() {
    if (sending) return;
    if (!draft.jobTitle.trim()) {
      setJobTitleMissing(true);
      document.getElementById('feedback-job-title')?.focus();
      return;
    }
    setSending(true);
    setSendFailed(false);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, assigned, answers: draft, activity: readActivity(role) }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      saveDraft(role, null);
      setSubmitted(true);
    } catch {
      setSendFailed(true);
    } finally {
      setSending(false);
    }
  }

  if (submitted) {
    return (
      <div className={styles.thanks} role="status">
        <p className={styles.thanksTitle}>Thank you! Your feedback has been sent.</p>
        <p className={styles.thanksText}>
          If you&rsquo;d like to keep in touch or get updates about ClaimsDock, feel free to drop me a line:{' '}
          <a className={styles.link} href="mailto:joseph.r.hren@gmail.com">
            joseph.r.hren@gmail.com
          </a>
        </p>
        <p className={styles.thanksText}>
          Or take a look at the ClaimsDock case study:{' '}
          <a className={styles.link} href="https://jrhren.com" target="_blank" rel="noopener noreferrer">
            jrhren.com
          </a>
        </p>
        <div className={styles.footer}>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  }

  const a = summary.assigned;

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <TextField
        id="feedback-job-title"
        label="Your job title"
        value={draft.jobTitle}
        onChange={(v) => set('jobTitle', v)}
        error={jobTitleMissing ? 'Please add your job title.' : undefined}
        autoComplete="organization-title"
      />
      <TextField label="Your name (optional)" value={draft.name} onChange={(v) => set('name', v)} autoComplete="name" />

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>
          The claim from your instructions: {assigned.claim} ({assigned.patient})
        </h3>

        {a.kind === 'not_opened' && (
          <>
            <p className={styles.recap}>You didn&rsquo;t open this claim.</p>
            <ChoiceGroup label="Were you able to find it?" options={['Yes', 'No']} value={draft.foundClaim} onChange={(v) => set('foundClaim', v)} />
            <TextArea label="What got in the way? (optional)" value={draft.notFoundWhy} onChange={(v) => set('notFoundWhy', v)} />
          </>
        )}

        {a.kind === 'no_action' && (
          <>
            <p className={styles.recap}>You opened this claim but didn&rsquo;t take an action.</p>
            <ChoiceGroup
              label="What stopped you from taking an action?"
              options={NO_ACTION_REASONS}
              value={draft.noActionReason}
              onChange={(v) => set('noActionReason', v)}
              wrap
            />
            <TextArea label="Tell me more (optional)" value={draft.noActionMore} onChange={(v) => set('noActionMore', v)} />
          </>
        )}

        {a.kind === 'agreed' && (
          <>
            <p className={styles.recap}>
              You {a.actionPast} this claim. ClaimsDock recommended <strong>{a.recommended}</strong>.
            </p>
            <TextArea label="What did you check before agreeing? (optional)" value={draft.agreedChecked} onChange={(v) => set('agreedChecked', v)} />
          </>
        )}

        {a.kind === 'disagreed' && (
          <>
            <p className={styles.recap}>
              ClaimsDock recommended <strong>{a.recommended}</strong>. You {a.actionPast} this claim.
            </p>
            <TextArea label="What made the difference?" value={draft.disagreedWhy} onChange={(v) => set('disagreedWhy', v)} rows={4} />
          </>
        )}
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Anchor</h3>
        {summary.anchorQuestions.length > 0 ? (
          <>
            <p className={styles.recap}>
              You asked Anchor {summary.anchorQuestions.length === 1 ? 'one question' : `${summary.anchorQuestions.length} questions`}:
            </p>
            <ul className={styles.recapList}>
              {summary.anchorQuestions.slice(0, 3).map((q, i) => (
                <li key={i}>&ldquo;{q}&rdquo;</li>
              ))}
              {summary.anchorQuestions.length > 3 && <li>and {summary.anchorQuestions.length - 3} more</li>}
            </ul>
            <ChoiceGroup
              label="Did Anchor's answers help you decide?"
              options={['Yes', 'Somewhat', 'No']}
              value={draft.anchorHelped}
              onChange={(v) => set('anchorHelped', v)}
            />
            <TextArea label="Why? (optional)" value={draft.anchorWhy} onChange={(v) => set('anchorWhy', v)} />
          </>
        ) : (
          <TextArea
            label="Was there a reason you didn't use Anchor? (optional)"
            value={draft.noAnchorWhy}
            onChange={(v) => set('noAnchorWhy', v)}
          />
        )}
      </section>

      {summary.otherDecisions.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Other claims</h3>
          <p className={styles.recap}>
            You also took action on {summary.otherDecisions.length === 1 ? 'one other claim' : `${summary.otherDecisions.length} other claims`}:
          </p>
          <ul className={styles.recapList}>
            {summary.otherDecisions.map((d) => (
              <li key={d.claim}>
                {d.claim}: you {d.actionPast} it; ClaimsDock recommended {d.recommended}
              </li>
            ))}
          </ul>
          <TextArea label="Anything worth adding about these? (optional)" value={draft.otherClaimsNote} onChange={(v) => set('otherClaimsNote', v)} />
        </section>
      )}

      <section className={styles.section}>
        <ChoiceGroup
          label="How much do you trust ClaimsDock's recommendations on claims?"
          options={TRUST_OPTIONS}
          value={draft.trust}
          onChange={(v) => set('trust', v)}
        />
        <TextArea label="Why? (optional)" value={draft.trustWhy} onChange={(v) => set('trustWhy', v)} />
      </section>

      <section className={styles.section}>
        <TextArea
          label="Anything else you'd like to share about your experience using ClaimsDock? (optional)"
          value={draft.anythingElse}
          onChange={(v) => set('anythingElse', v)}
          rows={4}
        />
        <TextField
          label="If you'd like to see results of user testing feedback, updates on ClaimsDock, to follow up with me, or to keep in touch, please enter your email (optional)."
          placeholder="Email"
          type="email"
          value={draft.email}
          onChange={(v) => set('email', v)}
          autoComplete="email"
        />
      </section>

      <p className={styles.disclosure}>
        Your activity in this visit (claims opened, actions taken, and questions asked of Anchor) is included with your
        feedback. Your name and email are only used for the purposes above, never shared, and deleted on request.
      </p>

      {sendFailed && (
        <p className={styles.error} role="alert">
          Your feedback didn&rsquo;t send. Your answers are saved here, so please try again.
        </p>
      )}

      <div className={styles.footer}>
        <Button type="submit" disabled={sending}>
          {sending ? 'Sending…' : sendFailed ? 'Try again' : 'Submit'}
        </Button>
      </div>
    </form>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  placeholder,
  autoComplete,
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        className={`${styles.input} ${error ? styles.inputError : ''}`}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && (
        <p id={`${inputId}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

function TextArea({ label, value, onChange, rows = 2 }: { label: ReactNode; value: string; onChange: (v: string) => void; rows?: number }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <textarea id={id} className={styles.input} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** Single-choice question as a row of buttons (native radios underneath, so
 *  arrow keys and screen readers work). Nothing preselected. */
function ChoiceGroup({
  label,
  options,
  value,
  onChange,
  wrap = false,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  wrap?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className={styles.field}>
      <legend className={styles.label}>{label}</legend>
      <div className={`${styles.choices} ${wrap ? styles.choicesWrap : ''}`}>
        {options.map((option) => (
          <label key={option} className={`${styles.choice} ${value === option ? styles.choiceSelected : ''}`}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className={styles.choiceInput}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
