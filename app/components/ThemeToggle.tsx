'use client';

import { useEffect, useSyncExternalStore } from 'react';
import styles from './ThemeToggle.module.css';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();

// The theme script in layout.tsx sets data-theme before first paint; this reads and updates that attribute.
function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((notify) => notify());
}

// Dark mode masks a second copy of the collage (AnimatedBackground.module.css). Fetching that mask ahead of
// the switch keeps the unmasked photos from flashing on the first change to dark.
const PRINTS_MASK = '/collage-prints-mask.png';
let maskReady: Promise<void> | null = null;
function preloadMask(): Promise<void> {
  if (!maskReady) {
    const img = new Image();
    img.src = PRINTS_MASK;
    maskReady = img.decode().catch(() => undefined);
  }
  return maskReady;
}

/**
 * Switches the theme without flicker: every color changes in the same frame (per-element transitions are off
 * while `theme-switching` is on the root), and where the browser supports it the page cross-fades once.
 */
async function switchTheme(next: Theme) {
  const root = document.documentElement;
  if (next === 'dark') {
    // Never wait long: a slow network gets the switch anyway.
    await Promise.race([preloadMask(), new Promise((resolve) => setTimeout(resolve, 300))]);
  }
  const commit = () => {
    root.classList.add('theme-switching');
    applyTheme(next);
  };
  const settle = () => root.classList.remove('theme-switching');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && typeof document.startViewTransition === 'function') {
    document.startViewTransition(commit).finished.finally(settle);
  } else {
    commit();
    // Two frames: the new colors paint first, then transitions come back for hovers and the like.
    requestAnimationFrame(() => requestAnimationFrame(settle));
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function savedTheme(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function ThemeToggle() {
  // null on the server: the icon renders only once the client knows the theme, so it can't mismatch.
  const theme = useSyncExternalStore(subscribe, getTheme, () => null);

  // Until the reader picks a theme, follow the OS as it changes (e.g. automatic dark mode at sunset).
  useEffect(() => {
    const mql = window.matchMedia(DARK_QUERY);
    const follow = () => {
      if (!savedTheme()) void switchTheme(mql.matches ? 'dark' : 'light');
    };
    mql.addEventListener('change', follow);
    return () => mql.removeEventListener('change', follow);
  }, []);

  const toggle = () => {
    const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
    void switchTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the choice lasts for this page view only.
    }
  };

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      className={`${styles.toggle} await-background`}
      onClick={toggle}
      // Start fetching the dark-mode mask as soon as the reader reaches for the button.
      onPointerEnter={preloadMask}
      onFocus={preloadMask}
      aria-label={label}
      title={label}
      data-icon-clear="fixed"
    >
      {theme === null ? null : theme === 'dark' ? (
        // Lucide "sun"
        <svg viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        // Lucide "moon"
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
    </button>
  );
}
