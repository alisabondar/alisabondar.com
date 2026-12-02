'use client';

import { memo, useRef, useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { icons } from '../constants';
import { usePrefersReducedMotion } from '../utils/usePrefersReducedMotion';
import { clearIcons } from '../utils/iconClearance';
import styles from './AnimatedBackground.module.css';

/**
 * Depth parallax: over the whole page, the paper drifts up by PAPER_SHIFT_VH and the icons (nearer the
 * reader) by ICONS_SHIFT_VH, both much slower than the content, so the page reads as layers. Both start at
 * rest at the top of the page, so the hero shows the icons exactly where constants/icons.ts places them, and
 * the paper runs PAPER_SHIFT_VH past the bottom of the screen so the drift never shows its edge.
 */
const PAPER_SHIFT_VH = 6;
const ICONS_SHIFT_VH = 16;

function getIconDelay(delay: number, isDesktop: boolean) {
  return isDesktop ? Math.min(delay * 0.2, 0.5) : delay;
}

export interface AnimatedBackgroundProps {
  /** src of the icon to spotlight (matches the hobby featured in the hero). */
  highlightedIcon?: string;
}

export const AnimatedBackground = memo(function AnimatedBackground({ highlightedIcon }: AnimatedBackgroundProps) {
  const [iconsReady, setIconsReady] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const loadedCount = useRef(0);
  const paperRef = useRef<HTMLDivElement>(null);
  const iconsRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Written straight to the two layers' transforms (compositor-only), never through React state.
  useEffect(() => {
    const paper = paperRef.current;
    const iconsLayer = iconsRef.current;
    if (!paper || !iconsLayer) return;
    if (reducedMotion) {
      paper.style.transform = '';
      iconsLayer.style.transform = '';
      return;
    }

    let rafId: number | null = null;
    // The page height only changes with the viewport, so it's measured on resize, not every frame.
    let max = document.documentElement.scrollHeight - window.innerHeight;
    const update = () => {
      rafId = null;
      const t = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      paper.style.transform = `translate3d(0, ${(-t * PAPER_SHIFT_VH).toFixed(3)}vh, 0)`;
      iconsLayer.style.transform = `translate3d(0, ${(-t * ICONS_SHIFT_VH).toFixed(3)}vh, 0)`;
    };
    const schedule = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    const handleResize = () => {
      max = document.documentElement.scrollHeight - window.innerHeight;
      schedule();
    };

    window.addEventListener('resize', handleResize);
    update();
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion]);

  // Nudge icons off the foreground content (see utils/iconClearance.ts): after layout, when fonts land, and
  // whenever the screen or a marked element changes size (e.g. the hero's hobby line filling in).
  useEffect(() => {
    const layer = iconsRef.current;
    if (!layer) return;
    // A timeout, not requestAnimationFrame: it batches bursts of resize events just as well, and still runs
    // in a background tab, so the icons are already placed when the reader switches to it.
    let timer: ReturnType<typeof setTimeout> | null = null;
    const run = () => {
      timer = null;
      clearIcons(Array.from(layer.querySelectorAll<HTMLElement>('[data-icon]')));
    };
    const schedule = () => {
      if (timer === null) timer = setTimeout(run, 0);
    };

    const observer = new ResizeObserver(schedule);
    document.querySelectorAll('[data-icon-clear]').forEach((el) => observer.observe(el));
    window.addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      if (timer !== null) clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    const check = () => setIsDesktop(typeof window !== 'undefined' && window.innerWidth >= 641);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleIconLoad = useCallback(() => {
    loadedCount.current += 1;
    if (loadedCount.current >= icons.length) {
      setIconsReady(true);
    }
  }, []);

  useEffect(() => {
    const fallback = setTimeout(() => setIconsReady(true), 4000);
    return () => clearTimeout(fallback);
  }, []);

  return (
    <div className={styles.container}>
      <div ref={paperRef} className={styles.paperLayer} aria-hidden>
        <div className={styles.svgBackground} />
        <div className={styles.prints} />
      </div>

      <div
        ref={iconsRef}
        className={`${styles.iconsWrap} await-background`}
          aria-hidden
          style={{ visibility: iconsReady ? 'visible' : 'hidden' }}
        >
          {icons.map((icon, index) => {
            const animationClasses = [styles.iconFloat1, styles.iconFloat2, styles.iconFloat3, styles.iconFloat4];
            const animationClass = animationClasses[index % animationClasses.length];

            return (
              <div
                key={index}
                data-icon
                className={`${styles.icon} ${animationClass} ${icon.src === highlightedIcon ? styles.iconHighlighted : ''}`}
                style={{
                  left: `${icon.x}%`,
                  top: `${icon.y}%`,
                  animationDuration: `${icon.duration}s`,
                  animationDelay: `${getIconDelay(icon.delay, isDesktop)}s`,
                  animationPlayState: iconsReady ? 'running' : 'paused',
                }}
              >
                <div className={styles.iconInner}>
                  <Image
                    src={icon.src}
                    alt=""
                    width={icon.size}
                    height={icon.size}
                    className="pointer-events-none"
                    onLoad={handleIconLoad}
                  />
                </div>
              </div>
            );
          })}
        </div>
    </div>
  );
});
