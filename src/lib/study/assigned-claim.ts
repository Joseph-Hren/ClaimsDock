import type { StudyContent } from './study-content';

// Which claim the study sends a tester to (2026-12-29). Normally the role's
// default claim. For the adjuster study, if that claim isn't in Needs
// Approval in this week's results, a backup is picked by a fixed rule (the
// lowest claim number in Needs Approval), so every tester that week gets
// the same claim and it always needs a decision. Uses ClaimsDock's own
// status, never the tester's action, so the pick can't move mid-visit.

export interface AssignedClaim {
  claim: string;
  patient: string;
  /** True when the default claim wasn't in Needs Approval and a backup was used. */
  fallback: boolean;
}

interface RowLike {
  displayNumber: string;
  patientName: string;
  result: { status: string };
}

export function pickAssignedClaim(content: Pick<StudyContent, 'defaultClaim' | 'fallbackToNeedsApproval'>, rows: RowLike[]): AssignedClaim {
  const { claim, patient } = content.defaultClaim;
  const byDefault: AssignedClaim = { claim, patient, fallback: false };
  if (!content.fallbackToNeedsApproval) return byDefault;

  const own = rows.find((r) => r.displayNumber === claim);
  if (!own || own.result.status === 'Needs Approval') return byDefault;

  const backup = rows
    .filter((r) => r.result.status === 'Needs Approval')
    .sort((a, b) => a.displayNumber.localeCompare(b.displayNumber))[0];
  return backup ? { claim: backup.displayNumber, patient: backup.patientName, fallback: true } : byDefault;
}
