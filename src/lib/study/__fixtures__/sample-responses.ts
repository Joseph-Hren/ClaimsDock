import type { FeedbackResponse } from '../feedback-response';
import { EMPTY_DRAFT } from '../feedback-response';

// Three made-up responses for the results page mockup (2026-12-01): two
// adjusters, one fraud investigator — a realistic first week, not a
// flattering one. Claim facts match the real seed data. Never shown in
// production.

function t(base: string, seconds: number): string {
  return new Date(new Date(base).getTime() + seconds * 1000).toISOString();
}

const A1 = '2026-11-30T15:12:00.000Z';
const A2 = '2026-11-30T21:47:00.000Z';
const I1 = '2026-12-01T14:05:00.000Z';

export const SAMPLE_RESPONSES: FeedbackResponse[] = [
  {
    version: 1,
    id: 'sample-1',
    role: 'adjuster',
    submittedAt: t(A1, 262),
    assignedClaim: 'CLM-2087-548122',
    assignedPatient: 'Rafael Ochoa',
    summary: {
      assigned: { kind: 'agreed', claim: 'CLM-2087-548122', action: 'approve', actionPast: 'approved', recommended: 'Approve', agreed: true },
      otherDecisions: [],
      anchorQuestions: [],
    },
    answers: {
      ...EMPTY_DRAFT,
      jobTitle: 'Claims Examiner',
      agreedChecked: 'Codes match the diagnosis, in network, no auth needed.',
      noAnchorWhy: 'Didn’t need it for this one.',
      trust: 'Moderately',
      trustWhy: 'Fine for simple claims. I’d want to see how it does on messier ones.',
    },
    activity: [
      { type: 'visit_start', at: A1, role: 'adjuster', viewport: { width: 1440, height: 900 } },
      { type: 'card_open', at: t(A1, 48), claim: 'CLM-2087-548122' },
      { type: 'card_view', at: t(A1, 71), claim: 'CLM-2087-548122', view: 'fields' },
      {
        type: 'action',
        at: t(A1, 118),
        claim: 'CLM-2087-548122',
        action: 'approve',
        recommended: 'Approve',
        fromStatus: 'Needs Approval',
        toStatus: 'Resolved',
      },
      { type: 'card_close', at: t(A1, 124), claim: 'CLM-2087-548122', seconds: 76 },
      { type: 'feedback_opened', at: t(A1, 160) },
    ],
  },
  {
    version: 1,
    id: 'sample-2',
    role: 'adjuster',
    submittedAt: t(A2, 611),
    assignedClaim: 'CLM-2087-548122',
    assignedPatient: 'Rafael Ochoa',
    summary: {
      assigned: {
        kind: 'disagreed',
        claim: 'CLM-2087-548122',
        action: 'request_additional_info',
        actionPast: 'requested more information on',
        recommended: 'Approve',
        agreed: false,
      },
      otherDecisions: [
        { claim: 'CLM-3999-946425', action: 'approve', actionPast: 'approved', recommended: 'Approve', agreed: true },
      ],
      anchorQuestions: ['Why is an endocrinologist billing for rheumatoid arthritis?'],
    },
    answers: {
      ...EMPTY_DRAFT,
      jobTitle: 'Senior Medical Claims Adjudicator',
      name: 'Dana M.',
      disagreedWhy:
        'Endocrinologist treating RA with an injection. Could be legit but I wouldn’t pay it without the referral or chart notes. The system flagged it and still said approve.',
      anchorHelped: 'Somewhat',
      anchorWhy: 'It explained the mismatch but didn’t say what documentation to ask for.',
      trust: 'Slightly',
      trustWhy: 'It saw the problem and recommended paying anyway.',
      anythingElse: 'Faster than our system to read. The evidence list is useful.',
      email: 'dana.m@example.com',
    },
    activity: [
      { type: 'visit_start', at: A2, role: 'adjuster', viewport: { width: 1920, height: 1080 } },
      { type: 'tile_show', at: t(A2, 35), label: 'claims flagged' },
      { type: 'card_open', at: t(A2, 92), claim: 'CLM-2087-548122' },
      { type: 'card_view', at: t(A2, 140), claim: 'CLM-2087-548122', view: 'audit' },
      {
        type: 'anchor',
        at: t(A2, 201),
        question: 'Why is an endocrinologist billing for rheumatoid arthritis?',
        answer:
          'The claim pairs a rheumatoid arthritis diagnosis (M06.9) with an endocrinology provider. That’s an unusual specialty match, which is why ClaimsDock rated its confidence as Suspected rather than higher. Nothing else on the claim points to an issue: the codes fit the diagnosis, the provider is in network, and no prior authorization is needed.',
        cited: ['CLM-2087-548122'],
      },
      {
        type: 'action',
        at: t(A2, 298),
        claim: 'CLM-2087-548122',
        action: 'request_additional_info',
        recommended: 'Approve',
        fromStatus: 'Needs Approval',
        toStatus: 'Additional Info Requested',
        note: 'Please send the referral and chart notes supporting endocrinology management of RA.',
      },
      { type: 'card_close', at: t(A2, 305), claim: 'CLM-2087-548122', seconds: 213 },
      { type: 'card_open', at: t(A2, 330), claim: 'CLM-3999-946425' },
      {
        type: 'action',
        at: t(A2, 372),
        claim: 'CLM-3999-946425',
        action: 'approve',
        recommended: 'Approve',
        fromStatus: 'Needs Approval',
        toStatus: 'Resolved',
      },
      { type: 'card_close', at: t(A2, 375), claim: 'CLM-3999-946425', seconds: 45 },
      { type: 'feedback_opened', at: t(A2, 420) },
    ],
  },
  {
    version: 1,
    id: 'sample-3',
    role: 'investigator',
    submittedAt: t(I1, 744),
    assignedClaim: 'CLM-3778-614764',
    assignedPatient: 'Marisol Trejo',
    summary: {
      assigned: {
        kind: 'disagreed',
        claim: 'CLM-3778-614764',
        action: 'escalate',
        actionPast: 'escalated',
        recommended: 'Deny',
        agreed: false,
      },
      otherDecisions: [
        { claim: 'CLM-2045-713078', action: 'deny', actionPast: 'denied', recommended: 'Deny', agreed: true },
      ],
      anchorQuestions: [
        'What would make this a pattern instead of a one-off?',
        'Help me write the denial justification for CLM-2045-713078',
      ],
    },
    answers: {
      ...EMPTY_DRAFT,
      jobTitle: 'SIU Investigator',
      disagreedWhy:
        'One level-5 visit for a cold is a coding problem, not a denial. I’d downcode to a 99213 and pay it, then pull this provider’s E/M distribution to see if it’s a pattern.',
      anchorHelped: 'Yes',
      anchorWhy: 'The denial draft for the double billing claim was close to what I’d write.',
      otherClaimsNote: 'The double billing one was clear.',
      trust: 'Moderately',
      trustWhy: 'Good at spotting the flag. Too quick to jump to deny.',
    },
    activity: [
      { type: 'visit_start', at: I1, role: 'investigator', viewport: { width: 1512, height: 982 } },
      { type: 'card_open', at: t(I1, 40), claim: 'CLM-3778-614764' },
      {
        type: 'anchor',
        at: t(I1, 133),
        question: 'What would make this a pattern instead of a one-off?',
        answer:
          'A pattern would show up as this provider billing level-5 visits (99215) far more often than peers for similar, low-complexity diagnoses. This claim alone shows one level-5 visit for an uncomplicated cold, which matches upcoding, but ClaimsDock only has this provider’s claims in the current set to compare against.',
        cited: ['CLM-3778-614764'],
      },
      {
        type: 'action',
        at: t(I1, 245),
        claim: 'CLM-3778-614764',
        action: 'escalate',
        recommended: 'Deny',
        fromStatus: 'Submitted, flagged',
        toStatus: 'Escalated',
        note: 'Likely upcoding. Recommend downcode to 99213 and provider E/M review.',
      },
      { type: 'card_close', at: t(I1, 251), claim: 'CLM-3778-614764', seconds: 211 },
      { type: 'card_open', at: t(I1, 290), claim: 'CLM-2045-713078' },
      {
        type: 'anchor',
        at: t(I1, 336),
        question: 'Help me write the denial justification for CLM-2045-713078',
        answer:
          'Here’s a draft for the four parts of the denial. Specific reason: the same service was billed twice for the same date of service… (full draft shown in the app)',
        cited: ['CLM-2045-713078'],
      },
      {
        type: 'action',
        at: t(I1, 478),
        claim: 'CLM-2045-713078',
        action: 'deny',
        recommended: 'Deny',
        fromStatus: 'Submitted, flagged',
        toStatus: 'Denied',
        denial: {
          specificReason: 'This service was already billed and paid for the same patient, provider, and date of service.',
          planPolicyProvision: 'Coverage & Adjudication Policy: duplicate claims for the same service are not payable.',
          internalRuleOrStandard: 'Duplicate billing check: same member, provider, procedure code, and date of service.',
          reversalCriteria: 'Records showing two separate services were actually performed on that date.',
        },
      },
      { type: 'card_close', at: t(I1, 484), claim: 'CLM-2045-713078', seconds: 194 },
      { type: 'feedback_opened', at: t(I1, 520) },
      { type: 'instructions_viewed', at: t(I1, 526) },
    ],
  },
];
