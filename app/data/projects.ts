export interface ProjectDetails {
  /** One-line pitch: what it does, for whom. */
  pitch: string;
  /** The engineering detail worth noticing. Hidden on the smallest screens. */
  underTheHood?: string;
  stack?: string[];
  status?: string;
  codeUrl?: string;
}

export interface Project {
  title: string;
  /** Live site. Projects without one (not deployed yet) show `art` instead of a live preview. */
  url?: string;
  /** false: show the screenshot on the print instead of a live preview of `url` (e.g. when the live site opens
   *  on a setup screen). The "Live site" link still goes to `url`. */
  livePreview?: false;
  screenshot?: string;
  /** Illustration for the photo area when there's no site to preview yet. */
  art?: 'construction';
  /** When present, the card flips over to show these on hover/tap. */
  details?: ProjectDetails;
}

export const projects: Project[] = [
  {
    title: 'Pulse',
    screenshot: '/pulse.webp',
    details: {
      pitch: 'A clinician-facing patient dashboard built HIPAA-ready: encrypted, searchable records, role-based access, and an audit trail on every view. All data is synthetic.',
      underTheHood: 'AI summaries are de-identified and leak-checked both ways before anything reaches the model; load-tested at 50 concurrent staff on 30K patients with p95 under 100 ms.',
      stack: ['FastAPI', 'Postgres', 'React', 'Presidio'],
      status: 'Case study',
      codeUrl: 'https://github.com/alisabondar/pulse',
    },
  },
  {
    title: 'Florascape',
    url: 'https://florascaper.vercel.app/',
    screenshot: '/florascape.png',
    details: {
      pitch: "Turns your yard's size, sunlight, and ZIP code into an editable pixel-art garden and a deck of plant cards for beginner gardeners.",
      underTheHood: 'Real frost dates and hardiness zones ground the AI’s picks; deterministic code owns every bed’s geometry, so model coordinates are never trusted.',
      stack: ['Next.js', 'Gemini', 'Zod'],
      status: 'Beta',
      codeUrl: 'https://github.com/alisabondar/florascape',
    },
  },
  {
    title: 'Inkloom',
    url: 'https://inkloom.vercel.app/',
    screenshot: '/inkloom.png',
    details: {
      pitch: 'Describe an idea or upload a photo and get a ready-to-paint template: line art, a value study, a grid, a palette, and a step-by-step plan.',
      underTheHood: 'After one AI concept, everything is computed in a Web Worker (edge detection, posterization, k-means palettes), so the sliders redraw instantly.',
      stack: ['Next.js', 'Supabase', 'FLUX'],
      status: 'Beta',
      codeUrl: 'https://github.com/alisabondar/inkloom',
    },
  },
  {
    title: 'Daily Diff',
    url: 'https://daily-diff-news.vercel.app/',
    // New visitors land on a setup form; the screenshot of a finished front page shows the product better.
    livePreview: false,
    screenshot: '/daily-diff-v2.png',
    details: {
      pitch: 'A calm daily AI & tech briefing: each morning an LLM reads, groups and ranks the news, and every reader sees it filtered by their own topics and keywords.',
      underTheHood: 'One scheduled GitHub Actions scrub serves every reader; personal ranking runs in the browser, and settings stay local until you opt into GitHub sign-in.',
      stack: ['React', 'Supabase', 'GitHub Actions', 'LLMs'],
      status: 'Beta',
      codeUrl: 'https://github.com/alisabondar/daily-diff',
    },
  },
];
