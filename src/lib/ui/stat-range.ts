// StatTiles' Today/7d/30d range filtering (Phase 13 Pass F, pulled forward
// and tested against the 20-claim set before the 100-claim scale-up).
// Two genuinely different readings, not one shared rule: for auto-approved/
// flagged/fraud-suspected, the range asks "did this happen recently"
// (filtered by submitted_date); for the nearing-SLA-deadline tile, it asks
// "how soon" (filtered by remaining time before breach) — a claim submitted
// weeks ago that's about to breach today should still show up under
// "Today" for that tile, which a submission-date filter alone would miss.

import type { ClaimStatus } from '../rules/status';
import type { DashboardClaimRow } from './dashboard-rows';
import { slaHoursRemaining } from '../rules/sla-label';

export type StatRange = 'today' | '7d' | '30d';

const RANGE_HOURS: Record<StatRange, number> = {
  today: 24,
  '7d': 24 * 7,
  '30d': 24 * 30,
};

// Nearing-SLA-deadline reads Today/7d/30d as time left before the deadline
// (2026-12-07): Today = within 48 hours, 7d = within 7 days, 30d = within 30
// days. Replaces percent-of-window thresholds (15/40/70%, 2026-08-06), which
// made the labels mean something other than what they said. Accepted
// trade-off: 30d covers nearly every undecided claim, since 30 days is the
// whole standard window — it reads as "all upcoming deadlines".
const SLA_RANGE_HOURS: Record<StatRange, number> = {
  today: 48,
  '7d': 24 * 7,
  '30d': 24 * 30,
};

/** Rows submitted within the last `range` — the "did this happen recently" reading. */
export function submittedWithinRange(rows: DashboardClaimRow[], range: StatRange, now: Date): DashboardClaimRow[] {
  const cutoffMs = now.getTime() - RANGE_HOURS[range] * 3_600_000;
  return rows.filter((r) => new Date(r.claim.submitted_date).getTime() >= cutoffMs);
}

// Only claims still waiting on a decision can be "nearing" their deadline
// (2026-11-30). Decided claims (Resolved incl. auto-approved, Denied, and
// Recoupment Requested, which follows an approval) have met it, and
// Additional Info Requested has its SLA paused. Escalated stays in: it's
// still undecided, and escalating doesn't stop the clock.
const SLA_ACTIVE_STATUSES: ReadonlySet<ClaimStatus> = new Set<ClaimStatus>([
  'Submitted, no flags',
  'Submitted, flagged',
  'Needs Approval',
  'Escalated',
]);

/** Undecided rows, not yet breached, due within the range — the "how soon" reading. */
export function breachingWithinRange(rows: DashboardClaimRow[], range: StatRange): DashboardClaimRow[] {
  const threshold = SLA_RANGE_HOURS[range];
  return rows.filter((r) => {
    if (!SLA_ACTIVE_STATUSES.has(r.status)) return false;
    if (r.sla.isBreached) return false;
    return slaHoursRemaining(r.sla) <= threshold;
  });
}
