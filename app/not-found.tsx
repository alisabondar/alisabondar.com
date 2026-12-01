import Link from 'next/link';
import { AnimatedBackground } from './components/AnimatedBackground';
import { Polaroid } from './components/Polaroid';
import styles from './not-found.module.css';

/** Missing pages land on the same collage, with an unexposed print in place of a photo. */
export default function NotFound() {
  return (
    <>
      <AnimatedBackground />
      <main className={`${styles.page} await-background`}>
        <div className={styles.print}>
          <Polaroid variant="portrait" title="Nothing developed here" year="404" />
        </div>
        <h1 className={styles.heading}>This page wandered off.</h1>
        <p className={styles.text}>The link may be old, or the page may have moved.</p>
        <Link href="/" className={styles.link}>
          Back to the scrapbook
        </Link>
      </main>
    </>
  );
}
