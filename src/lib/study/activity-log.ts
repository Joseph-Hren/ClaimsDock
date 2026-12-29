import type { StudyRole } from './study-role';

// Silent activity log for the practitioner study (2026-12-01) — see
// CLAUDE-feedback.md. Records what a tester does during one visit so the
// feedback form only has to ask what the log can't answer (why, and what
// they think). Included with every feedback submission, disclosed in the
// form itself.
//
// "One visit" = this browser tab's session: sessionStorage survives an
// accidental reload but not closing the tab. Separate from the audit log
// (localStorage), which persists across visits and doesn't record
// ClaimsDock's recommendation at the time of an action.

export type ActivityEvent =
  | { type: 'visit_start'; at: string; role: StudyRole; viewport: { width: number; height: number } }
  | { type: 'card_open'; at: string; claim: string }
  | { type: 'card_close'; at: string; claim: string; seconds: number }
  | { type: 'card_view'; at: string; claim: string; view: string }
  | {
      type: 'action';
      at: string;
      claim: string;
      action: string;
      /** ClaimsDock's recommendation for this claim when the action was taken. */
      recommended: string;
      fromStatus: string;
      toStatus: string;
      note?: string;
      denial?: Record<string, string>;
    }
  | { type: 'anchor'; at: string; question: string; answer: string; cited: string[] }
  | { type: 'tile_show'; at: string; label: string }
  | { type: 'appearance'; at: string; style?: string; theme?: string }
  | { type: 'feedback_opened'; at: string }
  | { type: 'instructions_viewed'; at: string };

/** Distributes Omit across the union, so each event keeps its own fields. */
type WithoutAt<T> = T extends unknown ? Omit<T, 'at'> : never;
export type NewActivityEvent = WithoutAt<ActivityEvent>;

const MAX_EVENTS = 500;
const MAX_ANSWER_CHARS = 4000;

function key(role: StudyRole): string {
  return `claimsdock:study-activity:${role}`;
}

export function readActivity(role: StudyRole): ActivityEvent[] {
  try {
    const raw = sessionStorage.getItem(key(role));
    return raw ? (JSON.parse(raw) as ActivityEvent[]) : [];
  } catch {
    return [];
  }
}

export function logActivity(role: StudyRole, event: NewActivityEvent): void {
  try {
    const events = readActivity(role);
    const stamped = { ...event, at: new Date().toISOString() } as ActivityEvent;
    if (stamped.type === 'anchor' && stamped.answer.length > MAX_ANSWER_CHARS) {
      stamped.answer = `${stamped.answer.slice(0, MAX_ANSWER_CHARS)}…`;
    }
    events.push(stamped);
    sessionStorage.setItem(key(role), JSON.stringify(events.slice(-MAX_EVENTS)));
  } catch {
    // Storage blocked or full: the visit just goes unrecorded.
  }
}

/** Logs visit_start once per tab session. */
export function startVisit(role: StudyRole): void {
  if (readActivity(role).some((e) => e.type === 'visit_start')) return;
  logActivity(role, {
    type: 'visit_start',
    role,
    viewport: { width: window.innerWidth, height: window.innerHeight },
  });
}
