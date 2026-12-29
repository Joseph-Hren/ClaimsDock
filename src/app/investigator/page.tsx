import DashboardLoader from '../../components/DashboardLoader';

// Study URL (see CLAUDE-feedback.md): same dashboard as /, with the
// investigator welcome overlay and Feedback link. force-dynamic for the same
// reason as app/page.tsx.
export const dynamic = 'force-dynamic';

export default function InvestigatorStudyPage() {
  return <DashboardLoader study="investigator" />;
}
