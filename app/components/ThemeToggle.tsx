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
      if (!savedTheme()) applyTheme(mql.matches ? 'dark' : 'light');
    };
    mql.addEventListener('change', follow);
    return () => mql.removeEventListener('change', follow);
  }, []);

  const toggle = () => {
    const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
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
