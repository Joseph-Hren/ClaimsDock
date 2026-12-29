import { describe, expect, it } from 'vitest';
import { MAX_EVENTS, MAX_FIELD_CHARS, validateSubmission, type AssignedClaims } from './validate-feedback';

const ASSIGNED: AssignedClaims = {
  adjuster: { claim: 'CLM-1', patient: 'A', allowFallback: true },
  investigator: { claim: 'CLM-2', patient: 'B', allowFallback: false },
};
const at = '2026-12-28T10:00:00.000Z';
const base = () => ({
  role: 'adjuster',
  answers: { jobTitle: 'Claims Examiner', trust: 'Very' },
  activity: [{ type: 'card_open', at, claim: 'CLM-1' }, { type: 'action', at, claim: 'CLM-1', action: 'approve', recommended: 'Approve', fromStatus: 'Needs Approval', toStatus: 'Resolved' }],
});

describe('validateSubmission', () => {
  it('accepts a valid submission, using the server-side claim and recomputed summary', () => {
    const r = validateSubmission({ ...base(), assignedClaim: 'FAKE', summary: { bogus: true } }, ASSIGNED);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.assignedClaim).toBe('CLM-1');
    expect(r.value.summary.assigned.kind).toBe('agreed');
    expect(r.value.answers.email).toBe('');
  });

  it('accepts a backup claim only for a role that allows one', () => {
    const backup = { claim: 'CLM-1234-567890', patient: 'Backup' };
    const r = validateSubmission({ ...base(), assigned: backup }, ASSIGNED);
    expect(r.ok && r.value.assignedClaim === 'CLM-1234-567890' && r.value.assignedFallback).toBe(true);
    expect(validateSubmission({ ...base(), role: 'investigator', assigned: backup }, ASSIGNED).ok).toBe(false);
    expect(validateSubmission({ ...base(), assigned: { claim: 'DROP TABLE', patient: 'x' } }, ASSIGNED).ok).toBe(false);
  });

  it('drops unknown answer fields', () => {
    const r = validateSubmission({ ...base(), answers: { jobTitle: 'X', extra: 'nope' } }, ASSIGNED);
    expect(r.ok && 'extra' in r.value.answers).toBe(false);
  });

  it('rejects bad role, missing job title, long text, and oversized or malformed activity', () => {
    expect(validateSubmission({ ...base(), role: 'admin' }, ASSIGNED).ok).toBe(false);
    expect(validateSubmission({ ...base(), answers: { jobTitle: '  ' } }, ASSIGNED).ok).toBe(false);
    expect(validateSubmission({ ...base(), answers: { jobTitle: 'X', anythingElse: 'a'.repeat(MAX_FIELD_CHARS + 1) } }, ASSIGNED).ok).toBe(false);
    expect(validateSubmission({ ...base(), activity: Array(MAX_EVENTS + 1).fill({ type: 'feedback_opened', at }) }, ASSIGNED).ok).toBe(false);
    expect(validateSubmission({ ...base(), activity: [{ at }] }, ASSIGNED).ok).toBe(false);
    expect(validateSubmission(null, ASSIGNED).ok).toBe(false);
  });
});
