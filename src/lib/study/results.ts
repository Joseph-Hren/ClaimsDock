import type { ActivityEvent } from './activity-log';
import type { FeedbackDraft, FeedbackResponse } from './feedback-response';
import { TRUST_OPTIONS } from './feedback-response';
import { agreesWithRecommendation, type AssignedClaimOutcome } from './feedback-summary';
import type { StudyRole } from './study-role';

// Pure helpers for the results page (2026-12-01): aggregates, the
// by-question view, and the readable visit timeline.

export const ROLE_LABEL: Record<StudyRole, string> = { adjuster: 'Adjuster', investigator: 'Fraud investigator' };
export const ROLE_PLURAL: Record<StudyRole, string> = { adjuster: 'Adjusters', investigator: 'Fraud investigators' };

export type OutcomeKind = AssignedClaimOutcome['kind'];
export const OUTCOME_ORDER: OutcomeKind[] = ['agreed', 'disagreed', 'no_action', 'not_opened'];
export const OUTCOME_LABEL: Record<OutcomeKind, string> = {
  agreed: 'Agreed with ClaimsDock',
  disagreed: 'Chose differently',
  no_action: 'Opened, no action',
  not_opened: 'Never opened',
};

/** Lowercase forms for "1 agreed · 1 chose differently". */
export const OUTCOME_SHORT: Record<OutcomeKind, string> = {
  agreed: 'agreed',
  disagreed: 'chose differently',
  no_action: 'opened, no action',
  not_opened: 'never opened',
};

/** Short past-tense action labels, e.g. for "Escalated · ClaimsDock: Deny". */
export const SHORT_ACTION: Record<string, string> = {
  approve: 'Approved',
  approve_with_edit: 'Approved',
  deny: 'Denied',
  escalate: 'Escalated',
  request_additional_info: 'Requested info',
};

export function outcomeCounts(responses: FeedbackResponse[]): Record<OutcomeKind, number> {
  const counts: Record<OutcomeKind, number> = { agreed: 0, disagreed: 0, no_action: 0, not_opened: 0 };
  for (const r of responses) counts[r.summary.assigned.kind]++;
  return counts;
}

/** Trust answers as indexes into TRUST_OPTIONS (skipped answers left out). */
export function trustIndexes(responses: FeedbackResponse[]): number[] {
  return responses.map((r) => TRUST_OPTIONS.indexOf(r.answers.trust)).filter((i) => i >= 0);
}

export const ANCHOR_ROWS = ['Yes', 'Somewhat', 'No', "Didn't use"] as const;
export function anchorCounts(responses: FeedbackResponse[]): Record<(typeof ANCHOR_ROWS)[number], number> {
  const counts = { Yes: 0, Somewhat: 0, No: 0, "Didn't use": 0 };
  for (const r of responses) {
    if (r.summary.anchorQuestions.length === 0) counts["Didn't use"]++;
    else if (r.answers.anchorHelped in counts) counts[r.answers.anchorHelped as 'Yes' | 'Somewhat' | 'No']++;
  }
  return counts;
}

/** Total seconds each response spent with the assigned claim's card open. */
export function secondsOnAssigned(r: FeedbackResponse): number {
  return r.activity.reduce((sum, e) => (e.type === 'card_close' && e.claim === r.assignedClaim ? sum + e.seconds : sum), 0);
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

// --- By question ---------------------------------------------------------

export interface QuestionAnswer {
  response: FeedbackResponse;
  /** Short context shown before the answer, e.g. "Escalated · ClaimsDock: Deny". */
  context?: string;
  text: string;
}

export interface QuestionGroup {
  question: string;
  answers: QuestionAnswer[];
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Written answers grouped by question, most valuable first; empty groups dropped. */
export function groupByQuestion(responses: FeedbackResponse[]): QuestionGroup[] {
  const pick = (
    question: string,
    get: (r: FeedbackResponse, a: FeedbackDraft) => { text: string; context?: string } | null,
  ): QuestionGroup => ({
    question,
    answers: responses.flatMap((r) => {
      const got = get(r, r.answers);
      return got && got.text.trim() ? [{ response: r, ...got }] : [];
    }),
  });

  return [
    pick('What made the difference? (chose differently from ClaimsDock)', (r, a) => {
      const o = r.summary.assigned;
      return o.kind === 'disagreed' ? { text: a.disagreedWhy, context: `${SHORT_ACTION[o.action]} · ClaimsDock: ${o.recommended}` } : null;
    }),
    pick('What stopped you from taking an action?', (r, a) =>
      r.summary.assigned.kind === 'no_action' ? { text: [a.noActionReason, a.noActionMore].filter(Boolean).join(': ') } : null,
    ),
    pick('Were you able to find it? (never opened the claim)', (r, a) =>
      r.summary.assigned.kind === 'not_opened' ? { text: [a.foundClaim, a.notFoundWhy].filter(Boolean).join(': ') } : null,
    ),
    pick('What did you check before agreeing?', (r, a) => (r.summary.assigned.kind === 'agreed' ? { text: a.agreedChecked } : null)),
    pick('Why that level of trust?', (_r, a) => ({ text: a.trustWhy, context: a.trust ? `Trust: ${a.trust}` : undefined })),
    pick("Did Anchor's answers help? Why?", (r, a) =>
      r.summary.anchorQuestions.length > 0 ? { text: a.anchorWhy, context: a.anchorHelped ? `Helped: ${a.anchorHelped}` : undefined } : null,
    ),
    pick("Reason for not using Anchor", (r, a) => (r.summary.anchorQuestions.length === 0 ? { text: a.noAnchorWhy } : null)),
    pick('Other claims they acted on', (_r, a) => ({ text: a.otherClaimsNote })),
    pick('Anything else', (_r, a) => ({ text: a.anythingElse })),
  ].filter((g) => g.answers.length > 0);
}

// --- Visit timeline ------------------------------------------------------

const VIEW_LABEL: Record<string, string> = { quick: 'Quick view', fields: 'All form fields', audit: 'Audit log' };
const ACTION_LABEL: Record<string, string> = {
  approve: 'Approved',
  approve_with_edit: 'Approved',
  deny: 'Denied',
  escalate: 'Escalated',
  request_additional_info: 'Requested more information on',
  note: 'Added a note to',
};

export interface TimelineEntry {
  /** "m:ss" since the visit started. */
  time: string;
  text: string;
  detail?: string;
  /** Marks actions that differ from ClaimsDock's recommendation. */
  disagreed?: boolean;
}

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function timeline(activity: ActivityEvent[]): TimelineEntry[] {
  const start = activity.length ? new Date(activity[0].at).getTime() : 0;
  return activity.flatMap((e): TimelineEntry[] => {
    const time = clock(Math.max(0, Math.round((new Date(e.at).getTime() - start) / 1000)));
    switch (e.type) {
      case 'visit_start':
        return [{ time, text: `Arrived (${e.viewport.width} × ${e.viewport.height} window)` }];
      case 'card_open':
        return [{ time, text: `Opened ${e.claim}` }];
      case 'card_close':
        return [{ time, text: `Closed ${e.claim} after ${formatDuration(e.seconds)}` }];
      case 'card_view':
        return [{ time, text: `Switched ${e.claim} to ${VIEW_LABEL[e.view] ?? e.view}` }];
      case 'action': {
        const label = ACTION_LABEL[e.action] ?? capitalize(e.action.replace(/_/g, ' '));
        const disagreed = agreesWithRecommendation(e.action, e.recommended) === false;
        return [{ time, text: `${label} ${e.claim} (ClaimsDock: ${e.recommended})`, detail: e.note, disagreed }];
      }
      case 'anchor':
        return [{ time, text: `Asked Anchor: “${e.question}”` }];
      case 'tile_show':
        return [{ time, text: `Showed “${e.label}” from the stat tiles` }];
      case 'appearance':
        return [{ time, text: `Changed ${e.style ? `style to ${e.style}` : `mode to ${e.theme}`}` }];
      case 'feedback_opened':
        return [{ time, text: 'Opened Feedback' }];
      case 'instructions_viewed':
        return [{ time, text: 'Viewed Instructions' }];
    }
  });
}
