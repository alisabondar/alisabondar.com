'use client';

import { useEffect, useState } from 'react';
import { RECOMMENDATIONS_URL, testimonials } from '../data/career';
import { usePrefersReducedMotion } from '../utils/usePrefersReducedMotion';
import styles from './Impact.module.css';

const ROTATE_MS = 5200;

export function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  // Auto-rotation stops when the reader presses pause, pauses while they're pointing at or tabbed into the
  // carousel, and is off entirely for reduced-motion users (they can still use the dots).
  const isRotating = !isPaused && !isHovered && !hasFocus && !reducedMotion;

  useEffect(() => {
    if (!isRotating) return;
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, ROTATE_MS);
    return () => clearInterval(interval);
  }, [isRotating]);

  const active = testimonials[activeIndex];

  return (
    <section
      className={`${styles.jobsWrap} ${styles.testimonials}`}
      aria-roledescription="carousel"
      aria-label="Testimonials"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setHasFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHasFocus(false);
      }}
    >
      <div className={styles.backdrop} style={{ background: 'rgb(var(--wash) / 0.5)' }} />
      <div className={styles.testimonialViewport} aria-live={isRotating ? 'off' : 'polite'}>
        <div key={activeIndex} className={styles.testimonialSlide}>
          <blockquote className={styles.testimonialQuote}>&ldquo;{active.quote}&rdquo;</blockquote>
          <p className={styles.testimonialAttribution}>
            —{' '}
            {active.onLinkedIn ? (
              <a href={RECOMMENDATIONS_URL} target="_blank" rel="noopener noreferrer" className={styles.testimonialLink}>
                {active.attribution}
                <span className="sr-only"> (full recommendation on LinkedIn, opens in a new tab)</span>
              </a>
            ) : (
              active.attribution
            )}
          </p>
        </div>
      </div>
      <div className={styles.testimonialDots}>
        {testimonials.map((t, index) => (
          <button
            key={t.quote}
            type="button"
            className={`${styles.testimonialDot} ${index === activeIndex ? styles.testimonialDotActive : ''}`}
            aria-label={`Show testimonial ${index + 1} of ${testimonials.length}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            onClick={() => setActiveIndex(index)}
          />
        ))}
        {reducedMotion ? null : (
          <button
            type="button"
            className={styles.testimonialPause}
            aria-label={isPaused ? 'Play testimonials' : 'Pause testimonials'}
            onClick={() => setIsPaused((paused) => !paused)}
          >
            {isPaused ? (
              <svg viewBox="0 0 10 10" aria-hidden>
                <path d="M2 1l7 4-7 4z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 10 10" aria-hidden>
                <path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" />
              </svg>
            )}
          </button>
        )}
      </div>
    </section>
  );
}
