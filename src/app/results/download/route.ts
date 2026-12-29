import { listFeedback } from '../../../lib/study/feedback-store';
import { isUnlocked } from '../../../lib/study/results-auth';

// Every stored response as one JSON file, for the unlocked results page.
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isUnlocked())) return new Response('Not found', { status: 404 });
  const responses = (await listFeedback()).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(responses, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="claimsdock-feedback-${date}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
