import type { ActivityEvent } from './activity-log';

// Turns a visit's activity log into what the feedback form branches on.
// Pure, so it's unit-tested (feedback-summary.test.ts).

const DECISIONS = ['approve', 'approve_with_edit', 'deny', 'escalate', 'request_additional_info'] as const;
type Decision = (typeof DECISIONS)[number];

const ACTION_PAST: Record<Decision, string> = {
  approve: 'approved',
  approve_with_edit: 'approved',
  deny: 'denied',
  escalate: 'escalated',
  request_additional_info: 'requested more information on',
};

const MATCHING_RECOMMENDATIONS: Record<Decision, string[]> = {
  approve: ['Approve', 'Approve as calculated'],
  approve_with_edit: ['Approve', 'Approve as calculated'],
  deny: ['Deny'],
  escalate: ['Escalate'],
  request_additional_info: ['Request Additional Info'],
};

export interface ClaimDecision {
  claim: string;
  action: Decision;
  /** e.g. "approved", for "You approved this claim." */
  actionPast: string;
  recommended: string;
  agreed: boolean;
}

export type AssignedClaimOutcome =
  | { kind: 'not_opened' }
  | { kind: 'no_action'; seconds: number }
  | ({ kind: 'agreed' | 'disagreed' } & ClaimDecision);

export interface FeedbackSummary {
  assigned: AssignedClaimOutcome;
  /** Last decision per other claim, disagreements first. */
  otherDecisions: ClaimDecision[];
  anchorQuestions: string[];
}

function isDecision(action: string): action is Decision {
  return (DECISIONS as readonly string[]).includes(action);
}

/** Whether an action matches ClaimsDock's recommendation; null for non-decisions (notes, undos). */
export function agreesWithRecommendation(action: string, recommended: string): boolean | null {
  return isDecision(action) ? MATCHING_RECOMMENDATIONS[action].includes(recommended) : null;
}

/** Last decision per claim (notes and undos aren't decisions). */
function lastDecisions(events: ActivityEvent[]): Map<string, ClaimDecision> {
  const byClaim = new Map<string, ClaimDecision>();
  for (const e of events) {
    if (e.type !== 'action' || !isDecision(e.action)) continue;
    byClaim.set(e.claim, {
      claim: e.claim,
      action: e.action,
      actionPast: ACTION_PAST[e.action],
      recommended: e.recommended,
      agreed: MATCHING_RECOMMENDATIONS[e.action].includes(e.recommended),
    });
  }
  return byClaim;
}

export function summarizeVisit(events: ActivityEvent[], assignedClaim: string): FeedbackSummary {
  const decisions = lastDecisions(events);

  let assigned: AssignedClaimOutcome;
  const decision = decisions.get(assignedClaim);
  if (decision) {
    assigned = { kind: decision.agreed ? 'agreed' : 'disagreed', ...decision };
  } else if (events.some((e) => e.type === 'card_open' && e.claim === assignedClaim)) {
    const seconds = events.reduce((sum, e) => (e.type === 'card_close' && e.claim === assignedClaim ? sum + e.seconds : sum), 0);
    assigned = { kind: 'no_action', seconds };
  } else {
    assigned = { kind: 'not_opened' };
  }

  const otherDecisions = Array.from(decisions.values())
    .filter((d) => d.claim !== assignedClaim)
    .sort((a, b) => Number(a.agreed) - Number(b.agreed));

  const anchorQuestions = events.flatMap((e) => (e.type === 'anchor' ? [e.question] : []));

  return { assigned, otherDecisions, anchorQuestions };
}
