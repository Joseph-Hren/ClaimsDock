import { del, get, list, put } from '@vercel/blob';
import type { FeedbackResponse } from './feedback-response';

// Feedback responses in the private Vercel Blob store (2026-12-28), the same
// store as the weekly Pipeline results. One JSON file per response, in a
// per-environment folder, so local and preview test submissions never mix
// with production ones. Server-only; the token never reaches the browser.

const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function folder(): string {
  return `feedback/${process.env.VERCEL_ENV ?? 'development'}/`;
}

export function feedbackStorageEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** Throws on failure, so the form can tell the tester it didn't send. */
export async function saveFeedback(response: FeedbackResponse): Promise<void> {
  await put(`${folder()}${response.id}.json`, JSON.stringify(response), {
    access: 'private',
    contentType: 'application/json',
    addRandomSuffix: false,
  });
}

export async function listFeedback(): Promise<FeedbackResponse[]> {
  if (!feedbackStorageEnabled()) return [];
  const pathnames: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: folder(), cursor });
    pathnames.push(...page.blobs.map((b) => b.pathname));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const files = await Promise.all(
    pathnames.map(async (p) => {
      const file = await get(p, { access: 'private', useCache: false });
      return file ? ((await new Response(file.stream).json()) as FeedbackResponse) : null;
    }),
  );
  return files.filter((f): f is FeedbackResponse => f !== null);
}

export async function deleteFeedback(id: string): Promise<void> {
  if (!ID_PATTERN.test(id)) throw new Error('Invalid response id.');
  await del(`${folder()}${id}.json`);
}

export function isResponseId(id: string): boolean {
  return ID_PATTERN.test(id);
}
