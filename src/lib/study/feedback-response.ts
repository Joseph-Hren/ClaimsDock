import type { ActivityEvent } from './activity-log';
import type { FeedbackSummary } from './feedback-summary';
import type { StudyRole } from './study-role';

// The shape of one saved feedback submission (2026-12-01) — written by the
// feedback form, read by the results page. Bump `version` if fields change
// shape, so the results page can tell old files from new.

export interface FeedbackDraft {
  jobTitle: string;
  name: string;
  foundClaim: string;
  notFoundWhy: string;
  noActionReason: string;
  noActionMore: string;
  agreedChecked: string;
  disagreedWhy: string;
  anchorHelped: string;
  anchorWhy: string;
  noAnchorWhy: string;
  otherClaimsNote: string;
  trust: string;
  trustWhy: string;
  anythingElse: string;
  email: string;
}

export const EMPTY_DRAFT: FeedbackDraft = {
  jobTitle: '',
  name: '',
  foundClaim: '',
  notFoundWhy: '',
  noActionReason: '',
  noActionMore: '',
  agreedChecked: '',
  disagreedWhy: '',
  anchorHelped: '',
  anchorWhy: '',
  noAnchorWhy: '',
  otherClaimsNote: '',
  trust: '',
  trustWhy: '',
  anythingElse: '',
  email: '',
};

export const TRUST_OPTIONS = ['Not at all', 'Slightly', 'Moderately', 'Very', 'Completely'];

export interface FeedbackResponse {
  version: 1;
  id: string;
  role: StudyRole;
  submittedAt: string;
  assignedClaim: string;
  assignedPatient: string;
  /** True when the default claim wasn't in Needs Approval that week and the
   *  tester got the weekly backup pick (see assigned-claim.ts). */
  assignedFallback?: boolean;
  summary: FeedbackSummary;
  answers: FeedbackDraft;
  activity: ActivityEvent[];
}
