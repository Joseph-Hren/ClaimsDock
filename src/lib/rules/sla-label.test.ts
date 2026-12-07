import { describe, expect, it } from 'vitest';
import { slaLabel, slaSortValue } from './sla-label';
import type { SlaStatus } from './sla';

function sla(windowHours: number, hoursLeft: number): SlaStatus {
  const activeElapsedHours = windowHours - hoursLeft;
  const percentRemaining = hoursLeft / windowHours;
  return { windowHours, activeElapsedHours, percentRemaining, isBreached: percentRemaining <= 0 };
}

describe('slaLabel', () => {
  it('shows days at 48 hours or more', () => {
    expect(slaLabel('Needs Approval', sla(720, 300))).toMatchObject({ kind: 'time', text: '12 days', long: '12 days left' });
    expect(slaLabel('Needs Approval', sla(72, 48))).toMatchObject({ text: '2 days' });
  });

  it('shows hours under 48 hours, never "0 hours"', () => {
    expect(slaLabel('Escalated', sla(72, 18.6))).toMatchObject({ text: '18 hours', long: '18 hours left' });
    expect(slaLabel('Escalated', sla(72, 1.2))).toMatchObject({ text: '1 hour' });
    expect(slaLabel('Escalated', sla(72, 0.3))).toMatchObject({ text: '1 hour' });
  });

  it('shows Breached, Paused, and a dash for decided claims', () => {
    expect(slaLabel('Needs Approval', sla(72, -4)).text).toBe('Breached');
    expect(slaLabel('Additional Info Requested', sla(72, 10)).text).toBe('Paused');
    for (const status of ['Resolved', 'Denied', 'Recoupment Requested'] as const) {
      expect(slaLabel(status, sla(720, 300))).toMatchObject({ kind: 'decided', text: '—' });
    }
  });
});

describe('slaSortValue', () => {
  it('puts an urgent claim with 36 hours left ahead of a standard claim with 15 days left (both 50%)', () => {
    expect(slaSortValue('Needs Approval', sla(72, 36))).toBeLessThan(slaSortValue('Needs Approval', sla(720, 360)));
  });

  it('sorts paused and decided claims after every active one', () => {
    const active = slaSortValue('Needs Approval', sla(720, 700));
    expect(slaSortValue('Additional Info Requested', sla(72, 1))).toBeGreaterThan(active);
    expect(slaSortValue('Resolved', sla(72, 1))).toBeGreaterThan(slaSortValue('Additional Info Requested', sla(72, 1)));
  });
});
