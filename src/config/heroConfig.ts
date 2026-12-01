export interface HeroHoverLine {
  prefix: string;
  highlight: string;
  suffix?: string;
}

export const HERO_PROFILE = {
  name: 'AKSHAT',
  role: 'PRODUCT DESIGNER',
  location: 'SAN FRANCISCO, CA',
  timeZone: 'America/Los_Angeles',
  timeZoneAbbr: 'PST',
  email: 'hello@akshat.design',
  bioHead: 'Designing software with craft',
  bioLine2: 'Building interfaces, design systems and',
  bioLine3: 'interactive experiences for the web.',
  guideIdle: 'Click around',
  guideActive: 'Click around · ESC to reset',
  aboutTitle: 'About Akshat',
  aboutCopy:
    'Product designer & creative technologist obsessed with tactile interfaces, micro-interactions, and thoughtful systems.',
  workProjects: [
    {
      title: 'Design System Architecture',
      tag: 'Systems · 2026',
      summary: 'Tokenized component library and motion primitives across web apps.',
    },
    {
      title: 'Interactive Web Lab',
      tag: 'Motion · 2026',
      summary: 'Physics-driven SVG experiments, boiling line shaders, and UI toys.',
    },
    {
      title: 'Enterprise AI Workspace',
      tag: 'Product · 2025',
      summary: 'Streamlined dashboards and agentic workflows for complex operations.',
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
  code: 'await shit.idea();',
  hoverTime: 0.22,
} as const;

export const CODE_BOX = {
  padX: 0.28,
  padY: 0.1,
  radius: 3,
} as const;

export const HOVER_LINES: Record<'character' | 'roll' | 'poop-sign' | 'flush', HeroHoverLine> = {
  character: { prefix: 'Akshat, ', highlight: 'thinker', suffix: ' designer.' },
  roll: { prefix: 'Pull for ', highlight: 'paper', suffix: ' ideas.' },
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
  heroSize: 66,
  heroY: -2.64,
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
