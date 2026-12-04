'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { AnimatedBackground } from './AnimatedBackground';
import { Journey } from './Journey';
import { Projects } from './Projects';
import { Impact } from './Impact';
import { Polaroid } from './Polaroid';
import type { YearData } from './GitHubActivityGraph';
import {
  getJourneyExitProgress,
  getJourneySectionVh,
  isMobileViewport,
  measureJourneyEnd,
  scrollToProgress,
} from '../utils/scrollTimeline';
import { scrollToSection } from '../utils/scrollToSection';
import { useRandomHobby } from '../utils/useRandomHobby';
import { timelineItems } from '../data/timeline';
import { JOURNEY_SHOW_START, CROSSFADE_END, MOBILE_HERO_FADE_SHARE, JOURNEY_EXIT_FADE } from '../constants';
import { useIsMobile } from '../utils/responsive';
import styles from './Home.module.css';

// Both heights are known at render time, so the CSS media query can pick one before hydration.
// That keeps the document height stable, which lets the browser restore scroll position and honor #hash links.
const journeyHeightVars = {
  '--journey-height-mobile': `${getJourneySectionVh(true) * 100}vh`,
  '--journey-height-desktop': `${getJourneySectionVh(false) * 100}vh`,
} as CSSProperties;

export interface HomeProps {
  contributionYears: YearData[];
}

export function Home({ contributionYears }: HomeProps) {
  const isMobile = useIsMobile();
  const hobby = useRandomHobby();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isPastJourney, setIsPastJourney] = useState(false);

  // Every load starts at the top (scroll restoration is off; see the gate script in layout.tsx), except
  // deep links like /#impact, which browsers don't reliably apply on a fresh load of this page.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) scrollToSection(id, 'instant');
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    let rafId: number | null = null;
    // The Journey's end sits at a fixed document offset; it only moves when the layout does (resize), so it's
    // measured then instead of on every scroll frame.
    let journeyEnd = measureJourneyEnd();

    const updateScrollProgress = () => {
      rafId = null;
      const mobile = isMobileViewport();
      const progress = scrollToProgress(window.scrollY, window.innerHeight, journeyEnd, mobile);
      // flushSync renders in this frame, before paint. Left to React's scheduler, the Journey would land a
      // frame behind the native scroll some frames and not others, which reads as judder.
      flushSync(() => {
        // Rounding lets React bail out of renders when sub-pixel scrolling doesn't change anything visible.
        setScrollProgress(Math.round(progress * 10000) / 10000);
        setIsPastJourney(mobile && journeyEnd !== undefined && window.scrollY >= journeyEnd);
      });
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateScrollProgress);
    };

    const handleResize = () => {
      journeyEnd = measureJourneyEnd();
      handleScroll();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    handleScroll();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const crossfade = Math.max(0, Math.min(1, (scrollProgress - JOURNEY_SHOW_START) / (CROSSFADE_END - JOURNEY_SHOW_START)));
  const heroOpacity = 1 - (isMobile ? Math.min(1, crossfade / MOBILE_HERO_FADE_SHARE) : crossfade);
  // Projects is held back until the last Journey card has faded out, then fades in over the next stretch of the
  // exit. Passing only this (rounded) value means Projects re-renders during the hand-off, not on every frame.
  const projectsHandoff =
    Math.round(
      Math.max(
        0,
        Math.min(
          1,
          (getJourneyExitProgress(scrollProgress) - JOURNEY_EXIT_FADE.CARDS_OUT_END) /
            (JOURNEY_EXIT_FADE.PROJECTS_IN_END - JOURNEY_EXIT_FADE.CARDS_OUT_END)
        )
      ) * 100
    ) / 100;

  return (
    <>
      {/* The icon only lights up alongside the hero's hobby line; once the hero scrolls away it rejoins the
          rest of the background so it doesn't compete with the content. */}
      <AnimatedBackground highlightedIcon={heroOpacity > 0 ? hobby?.icon : undefined} />
      {/* Not held back for the paper background (only the decorative icons are): the content, and the hero
          headshot that is the page's largest paint, show on first paint over the paper-colored page. */}
      <main id="main" className="relative z-20">
        {/* The Journey layer is pinned (sticky) for exactly the length of this track: the hero plus the Journey
            spacer. When the track ends it's released natively and Projects follows directly behind it. */}
        <div className={styles.pinnedTrack}>
          <section
            id="about"
            className={`relative flex min-h-screen items-center justify-center font-sans z-10 px-4 ${styles.underPinned}`}
          >
            <div className="relative z-10 text-center">
              <div
                className="transition-opacity duration-500 ease-out"
                style={{ opacity: heroOpacity, visibility: heroOpacity <= 0 ? 'hidden' : 'visible' }}
              >
                <div className={styles.headshot} data-icon-clear>
                  {/* The print is scaled to 0.72 (Home.module.css .headshot), so its photo shows about 155px wide. */}
                  <Polaroid
                    variant="portrait"
                    title="Alisa Bondar"
                    image="/headshot.jpg"
                    showCaption={false}
                    fetchPriority="high"
                    sizes="160px"
                  />
                </div>
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4" data-icon-clear>
                  Hi, I&apos;m Alisa.
                </h1>
                <p className={styles.tagline} data-icon-clear>
                  I went from the operating room to shipping LLM-powered products.
                </p>
                <p className={styles.obsession} data-icon-clear>
                  Currently obsessed with{' '}
                  <span className={`${styles.hobby} ${hobby ? styles.hobbyVisible : ''}`}>
                    {/* Non-breaking space keeps the line's height before the client picks a hobby. */}
                    {hobby?.label ?? '\u00a0'}
                  </span>
                </p>
                <div className="flex justify-center mt-6 sm:mt-8">
                  <svg
                    data-icon-clear
                    className={`w-5 h-5 sm:w-6 sm:h-6 text-foreground/80 animate-bounce ${styles.scrollHint}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
              </div>
            </div>
          </section>

          {/* After the hero in the document, so the page's H1 comes first; drawn on top of it at the top of the
              track (CSS order, Journey.module.css .pinned). */}
          <Journey scrollProgress={scrollProgress} isPastJourney={isPastJourney} />

          <section
            id="journey"
            aria-labelledby="journey-heading"
            className={`relative z-10 ${styles.journeySpacer}`}
            style={journeyHeightVars}
          >
            {/* The cards are drawn on scroll and hidden from assistive tech; this is the same timeline as text,
                in the server HTML for screen readers and search engines. */}
            <div className="sr-only">
              <h2 id="journey-heading">Journey</h2>
              <ol>
                {timelineItems.map((item) => (
                  <li key={`${item.title}-${item.year ?? ''}`}>
                    {item.title}
                    {item.year ? ` (${item.year})` : ''}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        <Projects handoff={projectsHandoff} />
        <Impact contributionYears={contributionYears} />
      </main>
    </>
  );
}
