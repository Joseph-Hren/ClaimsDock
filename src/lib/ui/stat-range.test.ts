import { describe, it, expect } from 'vitest';
import { submittedWithinRange, breachingWithinRange } from './stat-range';
import type { DashboardClaimRow } from './dashboard-rows';

// Only the fields submittedWithinRange/breachingWithinRange actually read —
// a full GeneratedClaim/PipelineClaimResult would be pure boilerplate here.
function fixtureRow(overrides: {
  hoursAgo?: number;
  isAutoApproved?: boolean;
  windowHours?: number;
  hoursLeft?: number;
  percentRemaining?: number;
  isBreached?: boolean;
  status?: DashboardClaimRow['status'];
}): DashboardClaimRow {
  const hoursAgo = overrides.hoursAgo ?? 1;
  const submitted = new Date(Date.now() - hoursAgo * 3_600_000).toISOString();
  return {
    claim: { submitted_date: submitted } as DashboardClaimRow['claim'],
    isAutoApproved: overrides.isAutoApproved ?? false,
    status: overrides.status ?? 'Submitted, no flags',
    category: 'clean',
    sla: {
      windowHours: overrides.windowHours ?? 720,
      activeElapsedHours: (overrides.windowHours ?? 720) - (overrides.hoursLeft ?? overrides.windowHours ?? 720),
      percentRemaining: overrides.percentRemaining ?? 1,
      isBreached: overrides.isBreached ?? false,
    },
  } as DashboardClaimRow;
}

describe('submittedWithinRange', () => {
  const now = new Date();

  it('includes a claim submitted 2 hours ago in "today"', () => {
    const rows = [fixtureRow({ hoursAgo: 2 })];
    expect(submittedWithinRange(rows, 'today', now)).toHaveLength(1);
  });

  it('excludes a claim submitted 3 days ago from "today" but includes it in "7d"', () => {
    const rows = [fixtureRow({ hoursAgo: 72 })];
    expect(submittedWithinRange(rows, 'today', now)).toHaveLength(0);
    expect(submittedWithinRange(rows, '7d', now)).toHaveLength(1);
  });

  it('excludes a claim submitted 40 days ago from "30d"', () => {
    const rows = [fixtureRow({ hoursAgo: 40 * 24 })];
    expect(submittedWithinRange(rows, '30d', now)).toHaveLength(0);
  });
});

describe('breachingWithinRange', () => {
  // Time left before the deadline (2026-12-07): Today <= 48 hours, 7d <= 7 days, 30d <= 30 days.

  it('includes a claim due in 30 hours under "today" (and 7d, and 30d)', () => {
    const rows = [fixtureRow({ hoursLeft: 30 })];
    expect(breachingWithinRange(rows, 'today')).toHaveLength(1);
    expect(breachingWithinRange(rows, '7d')).toHaveLength(1);
    expect(breachingWithinRange(rows, '30d')).toHaveLength(1);
  });

  it('excludes a claim due in 3 days from "today" but includes it in "7d" and "30d"', () => {
    const rows = [fixtureRow({ hoursLeft: 72 })];
    expect(breachingWithinRange(rows, 'today')).toHaveLength(0);
    expect(breachingWithinRange(rows, '7d')).toHaveLength(1);
    expect(breachingWithinRange(rows, '30d')).toHaveLength(1);
  });

  it('excludes a claim due in 20 days from "today" and "7d" but includes it in "30d"', () => {
    const rows = [fixtureRow({ hoursLeft: 480 })];
    expect(breachingWithinRange(rows, 'today')).toHaveLength(0);
    expect(breachingWithinRange(rows, '7d')).toHaveLength(0);
    expect(breachingWithinRange(rows, '30d')).toHaveLength(1);
  });

  it('judges an urgent claim by its hours, not its share of the window', () => {
    // 36 of 72 hours left is 50% of the window, but due within 48 hours.
    expect(breachingWithinRange([fixtureRow({ windowHours: 72, hoursLeft: 36 })], 'today')).toHaveLength(1);
  });

  it('excludes an already-breached claim regardless of range', () => {
    const rows = [fixtureRow({ isBreached: true, hoursLeft: -5 })];
    expect(breachingWithinRange(rows, '30d')).toHaveLength(0);
  });

  it('excludes decided and paused claims, even with almost no SLA time left', () => {
    for (const status of ['Resolved', 'Denied', 'Recoupment Requested', 'Additional Info Requested'] as const) {
      expect(breachingWithinRange([fixtureRow({ status, hoursLeft: 10 })], 'today')).toHaveLength(0);
    }
  });

  it('includes undecided claims, Escalated among them', () => {
    for (const status of ['Submitted, no flags', 'Submitted, flagged', 'Needs Approval', 'Escalated'] as const) {
      expect(breachingWithinRange([fixtureRow({ status, hoursLeft: 10 })], 'today')).toHaveLength(1);
    }
  });
});
