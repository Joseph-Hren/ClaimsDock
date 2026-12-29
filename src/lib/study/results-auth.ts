import { createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

// Access to the feedback results page (2026-12-28). The key (RESULTS_KEY,
// server env only) is entered once; the browser then keeps an httpOnly
// cookie holding a hash of it for 90 days. Changing the key signs every
// browser out. With no key configured, the page doesn't exist (404).

export const RESULTS_COOKIE = 'claimsdock_results';
export const RESULTS_COOKIE_MAX_AGE = 90 * 24 * 60 * 60;

function token(key: string): Buffer {
  return createHash('sha256').update(`claimsdock-results:${key}`).digest();
}

export function resultsKeyConfigured(): boolean {
  return Boolean(process.env.RESULTS_KEY);
}

export function keyMatches(input: string): boolean {
  const key = process.env.RESULTS_KEY;
  return Boolean(key) && timingSafeEqual(token(input), token(key!));
}

/** The cookie value for the current key. */
export function unlockedCookieValue(): string {
  return token(process.env.RESULTS_KEY ?? '').toString('hex');
}

export async function isUnlocked(): Promise<boolean> {
  const key = process.env.RESULTS_KEY;
  if (!key) return false;
  const value = (await cookies()).get(RESULTS_COOKIE)?.value;
  if (!value || value.length !== 64) return false;
  return timingSafeEqual(Buffer.from(value, 'hex'), token(key));
}
