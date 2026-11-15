'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks whether a scroll container has more content below its visible
 * area — drives the bottom-edge fade on the claim card's and Deny
 * overlay's scrolling sections (2026-11-15). False at the bottom and
 * whenever nothing scrolls, so a container that already fits never shows
 * a misleading fade.
 *
 * Returns a callback ref (not a ref object) so it works on elements that
 * mount later than the component itself — e.g. the Deny overlay's body,
 * which only exists in its input phase. Observes the container (viewport
 * resize) and each of its direct children at mount (content reflow), so
 * callers should wrap changing content in a stable child element.
 */
export function useScrollFade() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [moreBelow, setMoreBelow] = useState(false);

  useEffect(() => {
    if (!el) return;
    const update = () => setMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    Array.from(el.children).forEach((child) => ro.observe(child));
    el.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [el]);

  return { ref: setEl, el, moreBelow };
}
