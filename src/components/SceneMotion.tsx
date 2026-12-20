'use client';

import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';

const preference = '(prefers-reduced-motion: reduce)';
const change = 'sir-motion-change';

function subscribe(update: () => void) {
  const media = window.matchMedia(preference);
  media.addEventListener('change', update);
  window.addEventListener(change, update);
  return () => {
    media.removeEventListener('change', update);
    window.removeEventListener(change, update);
  };
}

function snapshot() {
  if (window.matchMedia(preference).matches) return 'reduced';
  return document.documentElement.hasAttribute('data-motion-paused') ? 'paused' : 'active';
}

export function useMotion() {
  return useSyncExternalStore(subscribe, snapshot, () => 'reduced');
}

export function SceneMotion() {
  const path = usePathname();
  const mode = useMotion();
  if (!['/', '/demo', '/remote', '/workflows'].includes(path)) return null;
  const playing = mode === 'active';
  const label = playing ? 'Pause motion' : 'Resume motion';
  return (
    <button className="motion-toggle" type="button" aria-label={label} title={label}
      onClick={() => {
        document.documentElement.toggleAttribute('data-motion-paused', playing);
        window.dispatchEvent(new Event(change));
      }}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
        <path d={playing ? 'M3 2h3v12H3zm7 0h3v12h-3z' : 'M3 1l11 7-11 7z'} />
      </svg>
    </button>
  );
}
