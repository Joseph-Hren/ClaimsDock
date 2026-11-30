// Progressive-loading endpoint (2026-08-10) — the homepage's client-side
// loader (components/DashboardLoader.tsx) polls this instead of awaiting
// /api/pipeline's own single all-or-nothing response. Backed by the exact
// same per-ISO-week cache (getCachedPipelineResults) either way, so polling
// never triggers a second live run just because /api/pipeline's cron
// pre-warm already ran, or another visitor's poll already kicked one off —
// pendingByWeek (cache.ts) already dedupes concurrent callers to one shared
// promise.
//
// Every poll (while not yet known complete) re-attaches a .then to that
// shared promise and returns the current snapshot immediately without
// waiting on it — cheap and idempotent even across many polls, since a
// promise that has already settled just resolves its handler right away.
// This is also what correctly finalizes an already-warm week: on a cache
// hit, progress.ts's startProgress/appendProgress never fire (the
// unstable_cache-wrapped function body is skipped entirely), so this route
// is the only place isComplete/results ever get set for that case, off the
// resolved value itself rather than the side channel.
//
// Updated 2026-11-30 for the Blob-backed cache (results-store.ts):
// - after() keeps a needed Pipeline run alive past this response, so it
//   finishes and saves to Blob even if no further polls arrive. Previously
//   the run was a detached promise the platform could freeze or drop.
// - Each poll waits briefly (up to FAST_PATH_MS) for the lookup, so a week
//   already stored in Blob comes back complete on the very first poll
//   instead of an empty snapshot and a second round trip.

import { after } from 'next/server';
import { getCachedPipelineResults, getPipelineProgressKey } from '../../../../lib/pipeline/cache';
import { getProgress, completeProgress } from '../../../../lib/pipeline/progress';
import { generateClaims } from '../../../../lib/claims/generate-claims';
import { buildDashboardRowsFromResults } from '../../../../lib/ui/dashboard-rows';

export const dynamic = 'force-dynamic';
// A cold run takes ~3 minutes; after() keeps it alive up to this limit.
export const maxDuration = 300;

/** How long a poll waits for the lookup before returning a snapshot. A Blob hit takes well under this. */
const FAST_PATH_MS = 1500;

export async function GET() {
  const now = new Date();
  const key = getPipelineProgressKey(now);
  const totalExpected = generateClaims(now).length;

  const state = getProgress(key);
  if (!state || !state.isComplete) {
    const run = getCachedPipelineResults(now).then(
      (results) => completeProgress(key, results),
      (err) => console.error('GET /api/pipeline/progress: pipeline run failed:', err),
    );
    after(() => run);
    await Promise.race([run, new Promise((resolve) => setTimeout(resolve, FAST_PATH_MS))]);
  }

  const current = getProgress(key);
  return Response.json({
    rows: buildDashboardRowsFromResults(now, current?.results ?? []),
    totalExpected: current?.totalExpected ?? totalExpected,
    isComplete: current?.isComplete ?? false,
  });
}
