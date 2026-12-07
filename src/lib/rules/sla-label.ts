import type { SlaStatus } from './sla';
import type { ClaimStatus } from './status';

// SLA shown as time left, not % of the window (2026-12-07). The two tiers
// differ ~10x (standard 30 days, urgent 72 hours), so "50%" meant 15 days
// on one claim and 36 hours on another. Severity still uses the percentage
// internally (rules/severity.ts) — this is display and filtering only.
//
// Values are a weekly snapshot: the claim set and its SLA are computed once
// per ISO week against that week's anchor moment (pipeline/cache.ts), so
// "12 days left" holds all week. Recomputing live would breach every urgent
// claim by midweek.

/** Claims with a decision on them — no deadline left to meet. */
const DECIDED: ReadonlySet<ClaimStatus> = new Set<ClaimStatus>(['Resolved', 'Denied', 'Recoupment Requested']);

/** Below this, show hours: "1 day" is too coarse for a 72-hour urgent window. */
const HOURS_THRESHOLD = 48;

export function slaHoursRemaining(sla: SlaStatus): number {
  return sla.windowHours - sla.activeElapsedHours;
}

export type SlaLabelKind = 'time' | 'breached' | 'paused' | 'decided';

export interface SlaLabel {
  kind: SlaLabelKind;
  /** e.g. "12 days", "18 hours", "Breached", "Paused", "—" */
  text: string;
  /** "12 days left" / "18 hours left"; same as text for the other kinds. */
  long: string;
  /** Screen-reader text for the decided dash. */
  ariaLabel?: string;
}

export function slaLabel(status: ClaimStatus, sla: SlaStatus): SlaLabel {
  if (DECIDED.has(status)) return { kind: 'decided', text: '—', long: '—', ariaLabel: 'No deadline, decided' };
  if (status === 'Additional Info Requested') return { kind: 'paused', text: 'Paused', long: 'Paused' };
  if (sla.isBreached) return { kind: 'breached', text: 'Breached', long: 'Breached' };
  const hours = slaHoursRemaining(sla);
  let text: string;
  if (hours < HOURS_THRESHOLD) {
    const h = Math.max(1, Math.floor(hours));
    text = `${h} ${h === 1 ? 'hour' : 'hours'}`;
  } else {
    const d = Math.floor(hours / 24);
    text = `${d} days`;
  }
  return { kind: 'time', text, long: `${text} left` };
}

/** Table sort key: soonest deadline first; paused and decided claims after all active ones. */
export function slaSortValue(status: ClaimStatus, sla: SlaStatus): number {
  const kind = slaLabel(status, sla).kind;
  if (kind === 'paused') return 1e9;
  if (kind === 'decided') return 2e9;
  return slaHoursRemaining(sla);
}
