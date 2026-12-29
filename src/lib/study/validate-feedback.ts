import type { ActivityEvent } from './activity-log';
import { EMPTY_DRAFT, type FeedbackDraft, type FeedbackResponse } from './feedback-response';
import { summarizeVisit } from './feedback-summary';
import type { StudyRole } from './study-role';

// Server-side check of a feedback submission (2026-12-28). The endpoint is
// public, so nothing from the browser is trusted as-is: unknown fields are
// dropped, text is length-capped, and the summary is recomputed from the
// activity log. The server, not the browser, sets the id and timestamp. The
// assigned claim comes from the browser (the weekly backup pick depends on that
// week's results) but must be the role's default, or a well-formed backup
// for a role that allows one.

export const MAX_FIELD_CHARS = 5000;
export const MAX_EVENTS = 500;
export const MAX_BODY_CHARS = 300_000;

export type Submission = Omit<FeedbackResponse, 'id' | 'submittedAt'>;
export type AssignedClaims = Record<StudyRole, { claim: string; patient: string; allowFallback: boolean }>;

const CLAIM_NUMBER = /^CLM-\d{4}-\d{6}$/;

type Result = { ok: true; value: Submission } | { ok: false; error: string };

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function validateSubmission(body: unknown, assigned: AssignedClaims): Result {
  if (!isObject(body)) return { ok: false, error: 'Body must be an object.' };

  const role = body.role;
  if (role !== 'adjuster' && role !== 'investigator') return { ok: false, error: 'Unknown role.' };

  if (!isObject(body.answers)) return { ok: false, error: 'Missing answers.' };
  const answers = { ...EMPTY_DRAFT };
  for (const field of Object.keys(EMPTY_DRAFT) as (keyof FeedbackDraft)[]) {
    const v = body.answers[field];
    if (v === undefined) continue;
    if (typeof v !== 'string') return { ok: false, error: `${field} must be text.` };
    if (v.length > MAX_FIELD_CHARS) return { ok: false, error: `${field} is too long.` };
    answers[field] = v;
  }
  if (!answers.jobTitle.trim()) return { ok: false, error: 'Job title is required.' };

  const activity = body.activity;
  if (!Array.isArray(activity)) return { ok: false, error: 'Missing activity.' };
  if (activity.length > MAX_EVENTS) return { ok: false, error: 'Too many activity events.' };
  if (!activity.every((e) => isObject(e) && typeof e.type === 'string' && typeof e.at === 'string')) {
    return { ok: false, error: 'Malformed activity event.' };
  }
  const events = activity as ActivityEvent[];

  const def = assigned[role];
  const sent = isObject(body.assigned) ? body.assigned : {};
  let claim = def.claim;
  let patient = def.patient;
  let fallback = false;
  if (sent.claim !== undefined && sent.claim !== def.claim) {
    if (!def.allowFallback) return { ok: false, error: 'Unexpected assigned claim.' };
    if (typeof sent.claim !== 'string' || !CLAIM_NUMBER.test(sent.claim)) return { ok: false, error: 'Malformed assigned claim.' };
    if (typeof sent.patient !== 'string' || sent.patient.length > 100) return { ok: false, error: 'Malformed assigned patient.' };
    claim = sent.claim;
    patient = sent.patient;
    fallback = true;
  }

  return {
    ok: true,
    value: {
      version: 1,
      role,
      assignedClaim: claim,
      assignedPatient: patient,
      assignedFallback: fallback,
      summary: summarizeVisit(events, claim),
      answers,
      activity: events,
    },
  };
}
