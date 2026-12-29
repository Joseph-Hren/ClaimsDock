import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ResultsUnlock from '../../components/ResultsUnlock';
import ResultsView from '../../components/ResultsView';
import { SAMPLE_RESPONSES } from '../../lib/study/__fixtures__/sample-responses';
import { listFeedback } from '../../lib/study/feedback-store';
import { isUnlocked, resultsKeyConfigured } from '../../lib/study/results-auth';

// Feedback results page (2026-12-28). Locked behind RESULTS_KEY (see
// lib/study/results-auth.ts); 404 when no key is configured. Reads this
// environment's responses from Blob. `?sample=1` shows the three sample
// responses, on a local server only.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Feedback results · ClaimsDock',
  robots: { index: false, follow: false },
};

export default async function ResultsPage({ searchParams }: { searchParams: Promise<{ sample?: string }> }) {
  const { sample } = await searchParams;
  if (sample !== undefined && !process.env.VERCEL_ENV) return <ResultsView responses={SAMPLE_RESPONSES} sample />;
  if (!resultsKeyConfigured()) notFound();
  if (!(await isUnlocked())) return <ResultsUnlock />;
  return <ResultsView responses={await listFeedback()} />;
}
