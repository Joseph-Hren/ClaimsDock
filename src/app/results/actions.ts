'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { deleteFeedback } from '../../lib/study/feedback-store';
import { RESULTS_COOKIE, RESULTS_COOKIE_MAX_AGE, isUnlocked, keyMatches, unlockedCookieValue } from '../../lib/study/results-auth';

export async function unlockResults(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const key = String(formData.get('key') ?? '').trim();
  if (!keyMatches(key)) return { error: "That key didn't work." };
  (await cookies()).set(RESULTS_COOKIE, unlockedCookieValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/results',
    maxAge: RESULTS_COOKIE_MAX_AGE,
  });
  redirect('/results');
}

export async function deleteResponse(id: string): Promise<void> {
  if (!(await isUnlocked())) throw new Error('Not authorized.');
  await deleteFeedback(id);
  revalidatePath('/results');
}
