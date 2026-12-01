export interface ContactLink {
  label: string;
  url: string;
  icon: 'email' | 'linkedin' | 'github' | 'resume';
}

export interface Job {
  company: string;
  role: string;
  period: string;
  achievements: string[];
}

export interface Testimonial {
  quote: string;
  attribution: string;
  /** Public LinkedIn recommendations link the name to the full text; private feedback has no link. */
  onLinkedIn?: boolean;
}

export const contactLinks: ContactLink[] = [
  {
    label: 'Email',
    url: 'mailto:alisa.k.bondar@gmail.com',
    icon: 'email',
  },
  {
    label: 'LinkedIn',
    url: 'https://linkedin.com/in/alisabondar',
    icon: 'linkedin',
  },
  {
    label: 'GitHub',
    url: 'https://github.com/alisabondar',
    icon: 'github',
  },
  {
    label: 'Resume',
    url: '/resume.pdf',
    icon: 'resume',
  },
];

export const jobs: Job[] = [
  {
    company: 'AlphaSights',
    role: 'Full Stack Software Engineer',
    period: '2024–2026',
    achievements: [
      'Designed and launched the company\'s first LLM-powered outreach workflow, doubling outreach emails sent per associate per day.',
      'Shipped a responsive, accessible customer-facing web app grown to 30K+ users and $225K+ in revenue in its first two quarters.',
      'Decomposed a Ruby monolith into domain-aligned Kotlin microservices, doubling the team\'s weekly deployments.',
      'Built an automated structured data capture flow, increasing usable data volume 1.8x for downstream products.',
      'Implemented AWS Cognito auth with magic link, Google, and LinkedIn login, streamlining onboarding and raising 60-day retention from 5% to 30%.',
      'Led API and analytics design across 8 repositories, standardizing service contracts and product instrumentation.',
      'Eliminated timeouts on a page used by ~2K associates by optimizing a 150+ field query and splitting data retrieval into targeted endpoints.',
      'Authored technical design docs for 10+ shipped initiatives, defining implementation plans and aligning stakeholders.',
      'Integrated Claude Code across the SDLC, from design docs and refactors to test writing, PR review, and production debugging, catching bugs earlier and raising code quality.',
    ],
  },
  {
    company: 'Inova Health System',
    role: 'eICU Data Assistant',
    period: '2022–2023',
    achievements: [
      'Managed 50+ patient transfer requests per overnight shift, organizing case details so intensivists and nurses could make timely decisions.',
      'Produced daily critical care capacity reports covering 200+ beds, informing senior leadership\'s staffing and bed allocation decisions.',
      'Tracked key health indicators for 200+ patients in Epic EMR to support timely care team coordination.',
    ],
  },
  {
    company: 'VHC Health',
    role: 'Support Technician',
    period: '2020–2023',
    achievements: [
      'Assisted in 75 open-heart surgeries as second scrub, anticipating surgical team needs and adapting in real time during high-stakes procedures.',
      'Coordinated with 20+ vendors and neighboring hospitals during COVID-19 to source backordered surgical supplies and keep critical inventory stocked.',
      'Presented purchase justifications for 10+ new surgical tools and equipment to leadership, helping bring new technology into patient care.',
    ],
  },
];

/** Where the full recommendations live; the names on LinkedIn quotes link here. */
export const RECOMMENDATIONS_URL = 'https://www.linkedin.com/in/alisabondar/details/recommendations/';

export const testimonials: Testimonial[] = [
  {
    quote: 'Alisa is proactive and never shies away from hard problems.',
    attribution: 'Billy, Senior Engineer',
    onLinkedIn: true,
  },
  {
    quote: '... always seeking to understand the business ‘why’ and exercising real problem solving skills.',
    attribution: 'Katya, Senior Product Manager',
    onLinkedIn: true,
  },
  {
    quote: 'Alisa is an incredibly reliable engineer and dedicated to finding the right solution.',
    attribution: 'Katelyn, Fellow SWE',
    onLinkedIn: true,
  },
  {
    quote: '... I watched her grow into a confident and independent engineer ...',
    attribution: 'Justin, Senior Engineer & Mentor',
    onLinkedIn: true,
  },
  {
    quote: 'She is one of the pillars of the team.',
    attribution: 'Former Healthcare Manager',
  },
];

export interface StatFigure {
  value: number;
  prefix?: string;
  suffix?: string;
}

export interface ImpactStat {
  figures: StatFigure[];
  label: string;
}

/** Headline numbers shown above the work history. Each one is backed by an AlphaSights bullet in `jobs`. */
export const impactStats: ImpactStat[] = [
  { figures: [{ value: 2, suffix: '×' }], label: 'outreach emails per associate from an LLM workflow I led' },
  {
    figures: [
      { value: 30, suffix: 'K+' },
      { value: 225, prefix: '$', suffix: 'K+' },
    ],
    label: 'users & revenue from a customer-facing product I co-built',
  },
  { figures: [{ value: 2, suffix: '×' }], label: 'weekly deploys after a Kotlin migration' },
];
