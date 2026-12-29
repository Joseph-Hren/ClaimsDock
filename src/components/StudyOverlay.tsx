'use client';

import { useState } from 'react';
import SlidingToggle from './SlidingToggle';
import { Button } from './Button';
import FeedbackForm from './FeedbackForm';
import { STUDY_CONTENT, studySteps } from '../lib/study/study-content';
import type { AssignedClaim } from '../lib/study/assigned-claim';
import { logActivity } from '../lib/study/activity-log';
import type { StudyRole } from '../lib/study/study-role';
import { useScrollFade } from '../lib/ui/useScrollFade';
import styles from './StudyOverlay.module.css';

// Practitioner study overlays (2026-12-01) — see CLAUDE-feedback.md. One
// component, two kinds:
// - welcome: opens on every visit to a study URL, once the dashboard loads.
// - feedback: opens from the header's Feedback link; a toggle switches
//   between the task instructions (to re-read after the welcome closes)
//   and the feedback form.
// Title (and the feedback toggle) stay fixed; the body scrolls, with the
// same bottom fade as the claim card.

export type StudyOverlayKind = 'welcome' | 'feedback';
type FeedbackTab = 'instructions' | 'feedback';

const FEEDBACK_TABS = [
  { id: 'instructions', label: 'Instructions' },
  { id: 'feedback', label: 'Feedback' },
];

export default function StudyOverlay({
  kind,
  role,
  assigned,
  onClose,
  closing,
}: {
  kind: StudyOverlayKind;
  role: StudyRole;
  assigned: AssignedClaim;
  onClose: () => void;
  closing: boolean;
}) {
  const [tab, setTab] = useState<FeedbackTab>('feedback');
  const { ref: bodyRef, moreBelow } = useScrollFade();
  const content = STUDY_CONTENT[role];
  const title = kind === 'welcome' ? (content?.welcomeTitle ?? 'Welcome') : tab === 'instructions' ? 'Instructions' : 'Feedback form';

  function changeTab(next: FeedbackTab) {
    setTab(next);
    if (next === 'instructions') logActivity(role, { type: 'instructions_viewed' });
  }

  const steps = content && (
    <ol className={styles.steps}>
      {studySteps(assigned.claim, assigned.patient).map((step, i) => (
        <li key={i}>{step}</li>
      ))}
    </ol>
  );
  const getStarted = content && (
    <div className={styles.footer}>
      <Button onClick={onClose}>Get started</Button>
    </div>
  );

  return (
    <div
      className={`${styles.frame} ${kind === 'feedback' ? styles.frameFeedback : ''} ${closing ? styles.closing : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-overlay-title"
    >
      <div className={styles.top}>
        <div className={styles.headerRow}>
          <h2 id="study-overlay-title" className={styles.title}>
            {title}
          </h2>
          <button className={styles.close} onClick={onClose} aria-label="Close">
            Close ×
          </button>
        </div>
        {kind === 'feedback' && (
          <SlidingToggle options={FEEDBACK_TABS} selected={tab} onChange={(id) => changeTab(id as FeedbackTab)} />
        )}
      </div>

      <div ref={bodyRef} className={`${styles.body} ${moreBelow ? styles.fadeBottom : ''}`}>
        {/* One stable child, so useScrollFade's observer sees content changes. */}
        <div className={styles.bodyInner}>
          {kind === 'welcome' && (
            <>
              {/* Placeholder — narrow screens only (CSS media query), so a
                  narrow desktop window sees it too. */}
              <p className={styles.phoneNote}>Phone note: ClaimsDock works best on a desktop or laptop.</p>
              {content && (
                <>
                  {content.intro.map((para, i) => (
                    <p key={i} className={styles.para}>
                      {para}
                    </p>
                  ))}
                  <h3 className={styles.subhead}>Quick walkthrough</h3>
                  {steps}
                  <p className={`${styles.para} ${styles.stepsNote}`}>
                    These steps can also be found in the Feedback form, under the &ldquo;Instructions&rdquo; tab.
                  </p>
                  {getStarted}
                </>
              )}
            </>
          )}

          {kind === 'feedback' && (
            <div role="tabpanel" aria-label={tab === 'instructions' ? 'Instructions' : 'Feedback'} className={styles.tabPanel}>
              {tab === 'instructions' && (
                <>
                  {steps}
                  {getStarted}
                </>
              )}
              {tab === 'feedback' && content && (
                <FeedbackForm
                  role={role}
                  assigned={assigned}
                  onClose={onClose}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
