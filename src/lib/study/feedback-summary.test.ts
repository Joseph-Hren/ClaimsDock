import { describe, expect, it } from 'vitest';
import { summarizeVisit } from './feedback-summary';
import type { ActivityEvent } from './activity-log';

const CLAIM = 'CLM-2087-548122';
const at = '2026-12-01T00:00:00.000Z';

function action(claim: string, act: string, recommended: string): ActivityEvent {
  return { type: 'action', at, claim, action: act, recommended, fromStatus: 'Needs Approval', toStatus: 'Resolved' };
}

describe('summarizeVisit', () => {
  it('reports the assigned claim as not opened when there is no activity', () => {
    expect(summarizeVisit([], CLAIM).assigned).toEqual({ kind: 'not_opened' });
  });

  it('reports opened-without-action with total time on the card', () => {
    const events: ActivityEvent[] = [
      { type: 'card_open', at, claim: CLAIM },
      { type: 'card_close', at, claim: CLAIM, seconds: 20 },
      { type: 'card_open', at, claim: CLAIM },
      { type: 'card_close', at, claim: CLAIM, seconds: 15 },
    ];
    expect(summarizeVisit(events, CLAIM).assigned).toEqual({ kind: 'no_action', seconds: 35 });
  });

  it('treats Approve as agreeing with "Approve as calculated"', () => {
    const s = summarizeVisit([action(CLAIM, 'approve', 'Approve as calculated')], CLAIM);
    expect(s.assigned.kind).toBe('agreed');
  });

  it('uses the last decision, ignoring notes and undos', () => {
    const events = [
      action(CLAIM, 'approve', 'Approve'),
      action(CLAIM, 'undo_approval', 'Approve'),
      action(CLAIM, 'escalate', 'Approve'),
      action(CLAIM, 'note', 'Approve'),
    ];
    const s = summarizeVisit(events, CLAIM);
    expect(s.assigned).toMatchObject({ kind: 'disagreed', actionPast: 'escalated', recommended: 'Approve' });
  });

  it('lists other claims with disagreements first, and collects Anchor questions', () => {
    const events: ActivityEvent[] = [
      action('CLM-1', 'approve', 'Approve'),
      action('CLM-2', 'deny', 'Escalate'),
      { type: 'anchor', at, question: 'Why Needs Approval?', answer: '…', cited: [] },
    ];
    const s = summarizeVisit(events, CLAIM);
    expect(s.otherDecisions.map((d) => d.claim)).toEqual(['CLM-2', 'CLM-1']);
    expect(s.anchorQuestions).toEqual(['Why Needs Approval?']);
  });
});
