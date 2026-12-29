import { randomUUID } from 'node:crypto';
import { feedbackStorageEnabled, saveFeedback } from '../../../lib/study/feedback-store';
import { STUDY_CONTENT } from '../../../lib/study/study-content';
import { MAX_BODY_CHARS, validateSubmission, type AssignedClaims } from '../../../lib/study/validate-feedback';

// Saves one practitioner feedback response (2026-12-28). Validation lives in
// lib/study/validate-feedback.ts; storage in lib/study/feedback-store.ts.

function assignedClaims(): AssignedClaims {
  const entry = (c: (typeof STUDY_CONTENT)['adjuster']) => ({
    claim: c?.defaultClaim.claim ?? '',
    patient: c?.defaultClaim.patient ?? '',
    allowFallback: c?.fallbackToNeedsApproval ?? false,
  });
  return { adjuster: entry(STUDY_CONTENT.adjuster), investigator: entry(STUDY_CONTENT.investigator) };
}

export async function POST(request: Request) {
  if (!feedbackStorageEnabled()) return Response.json({ error: 'Storage unavailable.' }, { status: 503 });

  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return Response.json({ error: 'Submission too large.' }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const result = validateSubmission(body, assignedClaims());
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });

  try {
    await saveFeedback({ ...result.value, id: randomUUID(), submittedAt: new Date().toISOString() });
  } catch (err) {
    console.error('POST /api/feedback: Blob write failed:', err);
    return Response.json({ error: 'Could not save.' }, { status: 500 });
  }
  return Response.json({ ok: true });
}
