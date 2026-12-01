export interface HeroHoverLine {
  prefix: string;
  highlight: string;
  suffix?: string;
}

export const HERO_PROFILE = {
  name: 'AKSHAT MISHRA',
  role: 'FORWARD DEPLOYED ENGINEER',
  location: 'INDORE, INDIA',
  timeZone: 'Asia/Kolkata',
  timeZoneAbbr: 'IST',
  email: '09akshatmishra@gmail.com',
  bioHead: 'Engineering for the real world',
  bioLine2: 'Building and deploying software that',
  bioLine3: 'solves problems where they happen.',
  guideIdle: 'Click around',
  guideActive: 'Click around - ESC to reset',
  aboutTitle: 'About Akshat Mishra',
  workTitle: 'Selected Work',
  aboutCopy: [
    'I am a Forward Deployed Engineer and a B.Tech Computer Science student specializing in Information & Cybersecurity at Shri Vaishnav Vidyapeeth Vishwavidyalaya in Indore.',
    'At my internship at enerzyAI, I built and deployed a loan disbursement system using Go and TypeScript, integrating Clerk and Digio to automate document verification and e-KYC. The Digio-powered workflow is projected to reduce manual verification time by around 40%.',
    'I also added automated tests and GitHub Actions CI pipelines to improve reliability and deployment efficiency. I am currently exploring machine learning, AI, browser automation, cloud architecture, Kubernetes, and Spring Boot.',
  ],
  education: 'B.Tech Computer Science (Information & Cybersecurity), Shri Vaishnav Vidyapeeth Vishwavidyalaya, Indore | Aug 2023-Oct 2027',
  experience: 'Intern at enerzyAI | Sep 2025-Feb 2026',
  technicalSkills: [
    { label: 'Languages', detail: 'JavaScript, TypeScript, Python, Go, C++, Java' },
    { label: 'Frontend', detail: 'React.js, Next.js, Redux Toolkit, Tailwind CSS, Remix, Shadcn/UI, Framer Motion, GSAP' },
    { label: 'Backend', detail: 'Node.js, Express.js, FastAPI, REST APIs, GraphQL, Socket.io, Microservices, RabbitMQ' },
    { label: 'Databases', detail: 'MongoDB, PostgreSQL, Redis, Firebase, MySQL' },
    { label: 'Cloud & Tools', detail: 'Docker, Azure, AWS, Cloudinary, Git, GitHub Actions, CI/CD' },
  ],
  socialLinks: [
    { label: 'GitHub', href: 'https://github.com/Cryptid09' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/akshat-mishra-947973289/' },
    { label: 'Email', href: 'mailto:09akshatmishra@gmail.com' },
  ],
  workProjects: [
    {
      title: 'Loan Disbursement & e-KYC System',
      tag: 'enerzyAI | Internship | 2025-26',
      summary: 'Built and deployed a loan disbursement workflow with Go, TypeScript, Clerk, and Digio. Automated document verification and e-KYC, with a projected 40% reduction in manual verification time. Added automated tests and GitHub Actions CI.',
    },
  ],
};

export const BOIL_CONFIG = {
  every: 140,
  scale: 5,
  freq: 0.022,
  rough: 0.38,
  step: 5,
} as const;

export const GLITCH_CONFIG = {
  on: true,
  every: [3, 7] as const,
  time: 0.65,
  spread: 6.5,
  shift: 24,
  slices: 5,
  blocks: 2,
  fps: 16,
  code: 'shipToProduction();',
  hoverTime: 0.22,
} as const;

export const CODE_BOX = {
  padX: 0.28,
  padY: 0.1,
  radius: 3,
} as const;

export const HOVER_LINES: Record<'character' | 'roll' | 'poop-sign' | 'flush', HeroHoverLine> = {
  character: { prefix: 'Akshat, ', highlight: 'builder', suffix: ' engineer.' },
  roll: { prefix: 'Pull for ', highlight: 'work', suffix: ' details.' },
  'poop-sign': { prefix: 'Say hi. ', highlight: 'Knock first.' },
  flush: { prefix: 'Not convinced? ', highlight: 'Flush', suffix: ' Start again.' },
};

export const ROLL_PULL = {
  length: 80,
  spring: 0.14,
  damp: 0.72,
} as const;

export const ROLL_WORD = {
  text: 'work',
  size: 34,
  x: 441,
  pulledX: 432,
  at: 30,
  drop: 17,
  radius: 49,
  axis: 541,
  rotate: -4,
  strips: 14,
} as const;

export const POOP_FLIP = {
  stiff: 38,
  damp: 6.5,
  kick: 260,
  depth: 0.03,
  cross: 0.16,
  hold: 1200,
} as const;

export const ROCKER = {
  press: 0.075,
  pop: 0.26,
  over: 0.12,
} as const;

export const LIGHT_SWITCH_PIVOT = {
  cx: 1102.5,
  cy: 454.8,
} as const;

export const STRIKE_CONFIG = {
  tilt: 0.24,
  lift: 0.3,
  bow: 0.035,
  left: 0.085,
  right: 0.055,
  width: 3,
} as const;

export const FIX_HAND = {
  face: '"Gochi Hand", cursive',
  weight: 400,
  size: 1.29,
  tilt: 4,
  lift: 1.36,
  dx: 0.17,
  jitter: 3,
} as const;

export const FLOOR_SHADOW = {
  x: 678,
  y: 836,
  w: 712,
  h: 107,
  rotate: 0,
  gap: 7,
  line: 1.5,
  slant: 35,
  rag: 2,
  ink: 1,
} as const;

export const QUIET_INTRO = {
  zoom: 0.14,
  dark: 0.5,
  press: 0.5,
  travel: 1.1,
  fade: 1.1,
  click: 0.05,
  spread: 0.15,
  soft: 0.35,
  rings: 2,
  lookTime: 1.2,
  caption: 0.5,
  glitch: 0.5,
  buzz: 1.5,
  drop: 0.45,
  strike: 0.8,
  demo: 1.5,
  code: 1.4,
  again: 3,
  againMax: 9,
} as const;

export const POSTER_LAYOUT = {
  heroSize: 74,
  heroY: 0,
  beside: 4.048,
  over: 2.759,
  artMinSize: 26.95,
  sloganDx: 0,
  platePos: 0.3,
  textMeasure: 22,
  cornerGap: 2,
  shrink: 0.8,
  sink: 0.5,
  textLineHeight: 1.4,
  headSize: 1.15,
  headGap: 32,
  headTopEm: -0.1739,
} as const;
