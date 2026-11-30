import { describe, it, expect, vi, beforeEach } from 'vitest';

const runPipelineMock = vi.fn();
vi.mock('./orchestrator', () => ({
  runPipeline: (...args: unknown[]) => runPipelineMock(...args),
}));

// Blob is faked as an in-memory map, the same way runPipeline is mocked
// above: what's under test is cache.ts's own lookup order (memory -> Blob
// -> real run -> save), ISO-week keying, and same-process dedup.
const fakeBlob = new Map<string, unknown>();
const writeMock = vi.fn(async (isoWeek: number, fp: string, results: unknown) => {
  fakeBlob.set(`${isoWeek}:${fp}`, results);
});
vi.mock('./results-store', () => ({
  readWeeklyResults: async (isoWeek: number, fp: string) => fakeBlob.get(`${isoWeek}:${fp}`) ?? null,
  writeWeeklyResults: (...args: [number, string, unknown]) => writeMock(...args),
}));

// Imported after the mock so it picks up the mocked orchestrator module.
const { getCachedPipelineResults, clearPipelineCache } = await import('./cache');

describe('getCachedPipelineResults', () => {
  beforeEach(() => {
    clearPipelineCache();
    fakeBlob.clear();
    writeMock.mockClear();
    runPipelineMock.mockReset();
  });

  it('calls runPipeline once and reuses the result for the same ISO week', async () => {
    runPipelineMock.mockResolvedValue([{ claim_id: 'A' }]);
    const monday = new Date('2026-07-20T09:00:00Z');
    const friday = new Date('2026-07-24T18:00:00Z');

    const first = await getCachedPipelineResults(monday);
    const second = await getCachedPipelineResults(friday);

    expect(runPipelineMock).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
  });

  it('recomputes when the ISO week changes', async () => {
    runPipelineMock.mockResolvedValueOnce([{ claim_id: 'week30' }]).mockResolvedValueOnce([{ claim_id: 'week31' }]);

    const week30 = await getCachedPipelineResults(new Date('2026-07-20T09:00:00Z'));
    const week31 = await getCachedPipelineResults(new Date('2026-07-27T09:00:00Z'));

    expect(runPipelineMock).toHaveBeenCalledTimes(2);
    expect(week30).not.toBe(week31);
  });

  it('shares one in-flight call across concurrent requests for an uncached week', async () => {
    let resolvePipeline!: (v: unknown) => void;
    runPipelineMock.mockReturnValue(new Promise((resolve) => (resolvePipeline = resolve)));

    const now = new Date('2026-07-20T09:00:00Z');
    const callA = getCachedPipelineResults(now);
    const callB = getCachedPipelineResults(now);

    resolvePipeline([{ claim_id: 'concurrent' }]);
    const [a, b] = await Promise.all([callA, callB]);

    expect(runPipelineMock).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
  });

  it('saves a fresh run to Blob', async () => {
    runPipelineMock.mockResolvedValue([{ claim_id: 'saved' }]);
    await getCachedPipelineResults(new Date('2026-07-20T09:00:00Z'));
    expect(writeMock).toHaveBeenCalledTimes(1);
  });

  it('serves a week already in Blob without running the Pipeline (a fresh instance)', async () => {
    runPipelineMock.mockResolvedValue([{ claim_id: 'stored' }]);
    const now = new Date('2026-07-20T09:00:00Z');
    const first = await getCachedPipelineResults(now);

    clearPipelineCache(); // simulate a different server instance: memory gone, Blob kept
    const second = await getCachedPipelineResults(now);

    expect(runPipelineMock).toHaveBeenCalledTimes(1);
    expect(second).toEqual(first);
  });

  it('retries on the next call after a failed run instead of caching the failure', async () => {
    runPipelineMock.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce([{ claim_id: 'retry' }]);
    const now = new Date('2026-07-20T09:00:00Z');

    await expect(getCachedPipelineResults(now)).rejects.toThrow('boom');
    await expect(getCachedPipelineResults(now)).resolves.toEqual([{ claim_id: 'retry' }]);
    expect(runPipelineMock).toHaveBeenCalledTimes(2);
  });
});
