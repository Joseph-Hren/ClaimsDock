import type { ReactNode } from 'react';
import type { StudyRole } from './study-role';

// Study overlay copy (2026-12-01), per role. The welcome overlay shows the
// intro + steps; Feedback → Instructions repeats the steps only. Steps are
// identical across roles apart from the claim, so the two groups' feedback
// stays comparable.

export interface StudyContent {
  welcomeTitle: string;
  /** The claim the steps send the tester to; the feedback form asks about it.
   *  See assigned-claim.ts for the weekly backup pick. */
  defaultClaim: { claim: string; patient: string };
  /** Whether to swap in a backup claim when the default isn't in Needs
   *  Approval that week. */
  fallbackToNeedsApproval: boolean;
  intro: ReactNode[];
}

function intro(roleName: string, extra?: string): ReactNode[] {
  return [
    <>
      I&rsquo;m Joseph Hren, the designer behind ClaimsDock. Thanks for spending about five minutes with it. Your
      perspective as a {roleName} is hugely valuable.
    </>,
    <>
      ClaimsDock is a prototype exploring how AI, confidence-based routing, and auto-approval can speed up routine
      reviews while keeping human judgment on edge cases.{extra ? ` ${extra}` : ''} Anchor, in the right-hand panel, is
      an AI copilot you can ask about any claim, policy rule, or system decision.
    </>,
    <>(All data in this prototype is synthetic&mdash;no real patient or medical information is used.)</>,
  ];
}

export function studySteps(claim: string, patient: string): ReactNode[] {
  return [
    <>
      Search for <strong>{claim}</strong> ({patient}) in the Claims List.
    </>,
    <>Review what ClaimsDock recommends and why.</>,
    <>
      Take an action on this claim. Take whatever action you feel is most appropriate. You can use the Anchor copilot
      to ask questions, give recommendations, or help write the note for whichever action you choose, including the
      required justification for a denial.
    </>,
    <>Feel free to explore any other claims or features of ClaimsDock.</>,
    <>
      Click <strong>Feedback</strong> in the top-right corner to share your thoughts.
    </>,
  ];
}

// Assigned claims; claim numbers never change week to week. The adjuster's
// was switched 2026-12-29 from Rafael Ochoa (CLM-2087-548122, Needs Approval
// in only 3 of 9 stored weekly runs) to Teodoro Vasquez, a complex-math
// claim (secondary payer share already confirmed) that was in Needs Approval
// in all 9. The investigator's fraud claim is authored, so it holds steady.
const ADJUSTER: StudyContent = {
  welcomeTitle: 'Welcome, and thank you',
  defaultClaim: { claim: 'CLM-2399-878357', patient: 'Teodoro Vasquez' },
  fallbackToNeedsApproval: true,
  intro: intro('claims adjuster'),
};

const INVESTIGATOR: StudyContent = {
  welcomeTitle: 'Welcome, and thank you',
  defaultClaim: { claim: 'CLM-3778-614764', patient: 'Marisol Trejo' },
  fallbackToNeedsApproval: false,
  intro: intro('fraud investigator', 'It also flags suspected fraud using billing patterns and provider history.'),
};

export const STUDY_CONTENT: Record<StudyRole, StudyContent | null> = {
  adjuster: ADJUSTER,
  investigator: INVESTIGATOR,
};
