import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Alisa Bondar, Software Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const asset = async (name: string) =>
  `data:image/jpeg;base64,${(await readFile(join(process.cwd(), 'app/assets', name))).toString('base64')}`;

/** Fetches just the glyphs we need from Google Fonts; returns null (default font) if offline. */
async function loadGoogleFont(family: string, weight: number, text: string) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

const NAME = 'Alisa Bondar';
const ROLE = 'Software Engineer';
const TAGLINE = 'From the operating room to shipping LLM-powered products.';
const DOMAIN = 'alisabondar.com';
const PROJECTS = 'PulseInkloom';

/** Clear tape across the top of a print, like the hero headshot and the Journey photos. */
const tape = (style: Record<string, string | number>) => (
  <div
    style={{
      position: 'absolute',
      width: 110,
      height: 30,
      background: 'rgba(255, 255, 255, 0.55)',
      boxShadow: '0 1px 2px rgba(0,0,0,0.18)',
      ...style,
    }}
  />
);

/**
 * The 1200×630 card LinkedIn, Slack and iMessage show for a link to the site. It's often shown at ~500px wide,
 * so everything that has to be read is large: the name, the role, and the one-line story. The headshot print
 * makes it recognizably her; Pulse (healthcare) and Inkloom (live) stand in for the projects.
 */
export default async function OpengraphImage() {
  const [paper, headshot, pulse, inkloom, playfair, garamond, playball] = await Promise.all([
    asset('og-paper.jpg'),
    asset('og-headshot.jpg'),
    asset('og-pulse.jpg'),
    asset('og-inkloom.jpg'),
    loadGoogleFont('Playfair+Display', 700, NAME + ROLE),
    loadGoogleFont('EB+Garamond', 500, TAGLINE + DOMAIN),
    loadGoogleFont('Playball', 400, PROJECTS),
  ]);

  const fonts = [
    ...(playfair ? [{ name: 'Playfair Display', data: playfair, weight: 700 as const }] : []),
    ...(garamond ? [{ name: 'EB Garamond', data: garamond, weight: 500 as const }] : []),
    ...(playball ? [{ name: 'Playball', data: playball, weight: 400 as const }] : []),
  ];

  /** A wide-format instant print of a project screenshot, captioned by hand. */
  const projectPrint = (src: string, caption: string, style: Record<string, string | number>) => (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        flexDirection: 'column',
        background: '#fdfbf6',
        padding: '12px 12px 0',
        boxShadow: '0 16px 34px rgba(0,0,0,0.24)',
        ...style,
      }}
    >
      <img src={src} width={268} height={168} alt="" style={{ objectFit: 'cover', objectPosition: 'top' }} />
      <div style={{ display: 'flex', justifyContent: 'center', padding: '6px 0 10px', fontFamily: 'Playball', fontSize: 30, color: '#1d1b19' }}>
        {caption}
      </div>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'Playfair Display' }}>
        <img src={paper} width={1200} height={630} alt="" style={{ position: 'absolute', inset: 0 }} />

        {/* The story, on a cream note pinned under the headshot. */}
        <div
          style={{
            position: 'absolute',
            left: 250,
            top: 142,
            width: 540,
            display: 'flex',
            flexDirection: 'column',
            padding: '42px 44px 38px 118px',
            background: 'rgba(255, 253, 248, 0.96)',
            boxShadow: '0 18px 40px rgba(0,0,0,0.18)',
            transform: 'rotate(-1.5deg)',
          }}
        >
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: '-0.05em', color: '#111', lineHeight: 0.95 }}>{NAME}</div>
          <div style={{ marginTop: 16, fontSize: 34, fontWeight: 700, letterSpacing: '-0.03em', color: 'rgb(214 96 88)' }}>{ROLE}</div>
          <div
            style={{
              marginTop: 20,
              fontSize: 27,
              lineHeight: 1.25,
              color: 'rgba(0,0,0,0.78)',
              fontFamily: 'EB Garamond',
            }}
          >
            {TAGLINE}
          </div>
          <div style={{ marginTop: 18, fontSize: 22, color: 'rgba(0,0,0,0.5)', fontFamily: 'EB Garamond' }}>{DOMAIN}</div>
        </div>

        {/* Project prints lie on top of the note's right edge. */}
        {projectPrint(pulse, 'Pulse', { right: 62, top: 58, transform: 'rotate(4deg)' })}
        {projectPrint(inkloom, 'Inkloom', { right: 150, top: 318, transform: 'rotate(-5deg)' })}

        {/* The headshot: a square instant print with a blank strip, taped down over the note's corner. */}
        <div
          style={{
            position: 'absolute',
            left: 62,
            top: 92,
            display: 'flex',
            flexDirection: 'column',
            background: '#fdfbf6',
            padding: '14px 14px 52px',
            boxShadow: '0 18px 36px rgba(0,0,0,0.28)',
            transform: 'rotate(-5deg)',
          }}
        >
          <img src={headshot} width={248} height={248} alt="" style={{ objectFit: 'cover' }} />
          {tape({ top: -14, left: 82, transform: 'rotate(3deg)' })}
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
