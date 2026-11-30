import { createHash } from 'node:crypto';
import { get, put } from '@vercel/blob';
import type { PipelineClaimResult } from './orchestrator';

// Durable per-ISO-week storage for Pipeline results in Vercel Blob
// (2026-11-30) — replaces unstable_cache, which was confirmed live not to
// persist in production: a reload 20 minutes after a full run, with no
// deploy in between, ran the full ~200s Pipeline again. One small JSON file
// per week (~215 KB), written once and read by every server instance.
//
// Private store; the read-write token lives only in server env vars
// (BLOB_READ_WRITE_TOKEN). With no token set, both functions are no-ops and
// the app falls back to in-memory-only caching, so local work never
// depends on Blob.

/**
 * Bump when Pipeline prompts, schemas, or category logic change, so a deploy
 * mid-week stops serving that week's results computed by the old logic.
 * Results are otherwise kept for the whole ISO week, across deploys.
 */
const PIPELINE_RESULTS_VERSION = 1;

function isEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/**
 * Separate folders per environment, so a local run or a preview deployment
 * can never overwrite the results production visitors see.
 */
function resultsPath(isoWeek: number, seedFingerprint: string): string {
  const env = process.env.VERCEL_ENV ?? 'development';
  const seedHash = createHash('sha256').update(seedFingerprint).digest('hex').slice(0, 16);
  return `pipeline-results/${env}/v${PIPELINE_RESULTS_VERSION}/${isoWeek}-${seedHash}.json`;
}

/** This week's stored results, or null if none are stored yet (or Blob is unavailable). */
export async function readWeeklyResults(isoWeek: number, seedFingerprint: string): Promise<PipelineClaimResult[] | null> {
  if (!isEnabled()) return null;
  try {
    // useCache: false — always read origin, so a file written moments ago
    // by another instance is never hidden behind a cached "not found".
    const file = await get(resultsPath(isoWeek, seedFingerprint), { access: 'private', useCache: false });
    if (!file) return null;
    return (await new Response(file.stream).json()) as PipelineClaimResult[];
  } catch (err) {
    console.error('readWeeklyResults: Blob read failed, treating as a cache miss:', err);
    return null;
  }
}

/** Saves this week's results. Failures are logged, never thrown — the visitor still gets their results. */
export async function writeWeeklyResults(isoWeek: number, seedFingerprint: string, results: PipelineClaimResult[]): Promise<void> {
  if (!isEnabled()) return;
  try {
    await put(resultsPath(isoWeek, seedFingerprint), JSON.stringify(results), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      // Two instances can finish a run for the same new week at nearly the
      // same moment; the later save simply wins.
      allowOverwrite: true,
    });
  } catch (err) {
    console.error('writeWeeklyResults: Blob write failed, results not persisted:', err);
  }
}
