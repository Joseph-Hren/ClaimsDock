import { useEffect, useState } from 'react';
import { getChannel } from 'storybook/preview-api';

function readGlobalsFromUrl(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('globals');
  if (!raw) return {};
  const parsed: Record<string, string> = {};
  raw.split(';').forEach((pair) => {
    const idx = pair.indexOf(':');
    if (idx > -1) parsed[pair.slice(0, idx)] = pair.slice(idx + 1);
  });
  return parsed;
}

/**
 * Keeps `data-style`/`data-theme` on `<html>` in sync with the toolbar for
 * pages with no story of their own (e.g. Overview.mdx) — the main decorator
 * in preview.tsx only runs for actual story renders, and Storybook's docs
 * iframe does a full reload (not an in-place re-render) on every toolbar
 * change, so a channel listener alone isn't enough; the URL is read on
 * mount to survive that reload, and the channel covers same-iframe updates.
 */
export function ThemeSync() {
  const [globals, setGlobals] = useState(() => ({
    style: 'ledger',
    theme: 'light',
    ...readGlobalsFromUrl(),
  }));

  useEffect(() => {
    const channel = getChannel();
    if (!channel) return;
    const onUpdate = (payload: { globals?: Record<string, string> }) =>
      setGlobals((g) => ({ ...g, ...payload.globals }));
    channel.on('updateGlobals', onUpdate);
    channel.on('globalsUpdated', onUpdate);
    return () => {
      channel.off('updateGlobals', onUpdate);
      channel.off('globalsUpdated', onUpdate);
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-style', globals.style ?? 'ledger');
    document.documentElement.setAttribute('data-theme', globals.theme ?? 'light');
  }, [globals]);

  return null;
}
