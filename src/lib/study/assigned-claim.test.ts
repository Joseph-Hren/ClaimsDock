import { describe, expect, it } from 'vitest';
import { pickAssignedClaim } from './assigned-claim';

const content = { defaultClaim: { claim: 'CLM-2', patient: 'Default' }, fallbackToNeedsApproval: true };
const row = (displayNumber: string, status: string) => ({ displayNumber, patientName: `P${displayNumber}`, result: { status } });

describe('pickAssignedClaim', () => {
  it('keeps the default claim when it is in Needs Approval', () => {
    expect(pickAssignedClaim(content, [row('CLM-1', 'Needs Approval'), row('CLM-2', 'Needs Approval')])).toEqual({ claim: 'CLM-2', patient: 'Default', fallback: false });
  });

  it('picks the lowest Needs Approval claim number when the default is not in Needs Approval', () => {
    const rows = [row('CLM-2', 'Resolved'), row('CLM-9', 'Needs Approval'), row('CLM-3', 'Needs Approval'), row('CLM-1', 'Escalated')];
    expect(pickAssignedClaim(content, rows)).toEqual({ claim: 'CLM-3', patient: 'PCLM-3', fallback: true });
  });

  it('keeps the default when fallback is off, rows are still loading, or nothing is in Needs Approval', () => {
    expect(pickAssignedClaim({ ...content, fallbackToNeedsApproval: false }, [row('CLM-2', 'Resolved'), row('CLM-3', 'Needs Approval')]).fallback).toBe(false);
    expect(pickAssignedClaim(content, []).claim).toBe('CLM-2');
    expect(pickAssignedClaim(content, [row('CLM-2', 'Resolved')]).claim).toBe('CLM-2');
  });
});
