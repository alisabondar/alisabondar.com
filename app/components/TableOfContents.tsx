'use client';

import { useEffect, useRef, useState } from 'react';
import { scrollToSection } from '../utils/scrollToSection';
import { SECTIONS, SMOOTH_SCROLL_DURATION_MS } from '../constants';
import styles from './TableOfContents.module.css';

export const TableOfContents = () => {
  const [activeSection, setActiveSection] = useState<string>('about');
  const isScrollingRef = useRef(false);

  useEffect(() => {
    let rafId: number | null = null;

    const updateActiveSection = () => {
      rafId = null;
      if (isScrollingRef.current) return;
      const scrollPosition = window.scrollY + window.innerHeight * 0.3;

      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const section = SECTIONS[i];
        const element = document.getElementById(section.id);
        if (element) {
          const rect = element.getBoundingClientRect();
          const elementTop = rect.top + window.scrollY;
          const elementBottom = elementTop + rect.height;

          if (scrollPosition >= elementTop && scrollPosition <= elementBottom) {
            setActiveSection(section.id);
            return;
          }
        }
      }
    };

    // One check per frame at most, batched with the page's other scroll work.
    const handleScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateActiveSection();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleClick = (sectionId: string) => {
    setActiveSection(sectionId);
    isScrollingRef.current = true;

    // Off the home page (e.g. the 404 page) the section isn't here, so go to it on the home page instead.
    if (!scrollToSection(sectionId)) {
      window.location.assign(`/#${sectionId}`);
      return;
    }

    setTimeout(() => {
      isScrollingRef.current = false;
    }, SMOOTH_SCROLL_DURATION_MS);
  };

  return (
    <nav className={`${styles.nav} await-background`} aria-label="Sections">
      <ul className={styles.list} data-icon-clear="fixed">
        {SECTIONS.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <li key={section.id}>
              <button
                onClick={() => handleClick(section.id)}
                className={`${styles.button} ${isActive ? styles.buttonActive : styles.buttonInactive}`}
                aria-label={`Navigate to ${section.label} section`}
                aria-current={isActive ? 'location' : undefined}
              >
                <span className={styles.label}>{section.label}</span>
                {isActive && (
                  <span
                    className={styles.indicator}
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          );
        })}
        <li>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.button} ${styles.buttonInactive}`}
            aria-label="Open resume (PDF, new tab)"
          >
            <span className={styles.label}>Resume ↗</span>
          </a>
        </li>
      </ul>
    </nav>
  );
};
