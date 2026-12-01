import { BOIL_CONFIG } from '../config/heroConfig';

type NoiseFn = (x: number, y: number) => number;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createPerlin2D(seed: number): NoiseFn {
  const rand = mulberry32(seed);
  const perm = new Uint8Array(512);
  const base = new Uint8Array(256);
  for (let i = 0; i < 256; i++) base[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = base[i];
    base[i] = base[j];
    base[j] = tmp;
  }
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255];

  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + t * (b - a);
  const grad = (hash: number, x: number, y: number) => {
    const h = hash & 7;
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;
    return ((h & 1) !== 0 ? -u : u) + ((h & 2) !== 0 ? -2 * v : 2 * v);
  };

  return (x: number, y: number) => {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);

    const aa = perm[perm[X] + Y];
    const ab = perm[perm[X] + Y + 1];
    const ba = perm[perm[X + 1] + Y];
    const bb = perm[perm[X + 1] + Y + 1];

    const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u);
    const x2 = lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u);
    return lerp(x1, x2, v) * 0.45;
  };
}

interface NoiseField {
  nx: (x: number, y: number) => number;
  ny: (x: number, y: number) => number;
}

function createField(seed: number): NoiseField {
  const n1x = createPerlin2D(seed);
  const n1y = createPerlin2D(seed + 101);
  const n2x = createPerlin2D(seed + 202);
  const n2y = createPerlin2D(seed + 303);
  const { freq, rough } = BOIL_CONFIG;

  return {
    nx: (x: number, y: number) =>
      n1x(x * freq, y * freq) + rough * n2x(x * freq * 2.1, y * freq * 2.1),
    ny: (x: number, y: number) =>
      n1y(x * freq, y * freq) + rough * n2y(x * freq * 2.1, y * freq * 2.1),
  };
}

const TOKEN_RE = /[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g;

interface Segment {
  cmd: 'M' | 'L' | 'C' | 'Q' | 'Z';
  pts: number[];
}

function parsePathSegments(d: string): Segment[] {
  const tokens = d.match(TOKEN_RE) ?? [];
  const segs: Segment[] = [];
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;

  const num = () => Number(tokens[i++]);

  while (i < tokens.length) {
    const tok = tokens[i];
    if (/^[a-zA-Z]$/.test(tok)) {
      cmd = tok;
      i++;
      if (cmd === 'Z' || cmd === 'z') {
        segs.push({ cmd: 'Z', pts: [] });
        cx = sx;
        cy = sy;
      }
      continue;
    }

    switch (cmd) {
      case 'M': {
        cx = num();
        cy = num();
        sx = cx;
        sy = cy;
        segs.push({ cmd: 'M', pts: [cx, cy] });
        cmd = 'L';
        break;
      }
      case 'm': {
        cx += num();
        cy += num();
        sx = cx;
        sy = cy;
        segs.push({ cmd: 'M', pts: [cx, cy] });
        cmd = 'l';
        break;
      }
      case 'L': {
        const nx = num();
        const ny = num();
        segs.push({ cmd: 'L', pts: [cx, cy, nx, ny] });
        cx = nx;
        cy = ny;
        break;
      }
      case 'l': {
        const nx = cx + num();
        const ny = cy + num();
        segs.push({ cmd: 'L', pts: [cx, cy, nx, ny] });
        cx = nx;
        cy = ny;
        break;
      }
      case 'H': {
        const nx = num();
        segs.push({ cmd: 'L', pts: [cx, cy, nx, cy] });
        cx = nx;
        break;
      }
      case 'h': {
        const nx = cx + num();
        segs.push({ cmd: 'L', pts: [cx, cy, nx, cy] });
        cx = nx;
        break;
      }
      case 'V': {
        const ny = num();
        segs.push({ cmd: 'L', pts: [cx, cy, cx, ny] });
        cy = ny;
        break;
      }
      case 'v': {
        const ny = cy + num();
        segs.push({ cmd: 'L', pts: [cx, cy, cx, ny] });
        cy = ny;
        break;
      }
      case 'C': {
        const x1 = num();
        const y1 = num();
        const x2 = num();
        const y2 = num();
        const x = num();
        const y = num();
        segs.push({ cmd: 'C', pts: [cx, cy, x1, y1, x2, y2, x, y] });
        cx = x;
        cy = y;
        break;
      }
      case 'c': {
        const x1 = cx + num();
        const y1 = cy + num();
        const x2 = cx + num();
        const y2 = cy + num();
        const x = cx + num();
        const y = cy + num();
        segs.push({ cmd: 'C', pts: [cx, cy, x1, y1, x2, y2, x, y] });
        cx = x;
        cy = y;
        break;
      }
      case 'Q': {
        const x1 = num();
        const y1 = num();
        const x = num();
        const y = num();
        segs.push({ cmd: 'Q', pts: [cx, cy, x1, y1, x, y] });
        cx = x;
        cy = y;
        break;
      }
      case 'q': {
        const x1 = cx + num();
        const y1 = cy + num();
        const x = cx + num();
        const y = cy + num();
        segs.push({ cmd: 'Q', pts: [cx, cy, x1, y1, x, y] });
        cx = x;
        cy = y;
        break;
      }
      default:
        i++;
        break;
    }
  }

  return segs;
}

function cubicAt(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t;
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
}

function quadAt(p0: number, p1: number, p2: number, t: number): number {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

function buildBoiledFrame(segs: Segment[], field: NoiseField, amp: number): string {
  const step = BOIL_CONFIG.step;
  const out: string[] = [];

  const displace = (x: number, y: number): [number, number] => [
    Number((x + field.nx(x, y) * amp).toFixed(2)),
    Number((y + field.ny(x, y) * amp).toFixed(2)),
  ];

  for (const seg of segs) {
    if (seg.cmd === 'Z') {
      out.push('Z');
      continue;
    }
    if (seg.cmd === 'M') {
      const [x, y] = displace(seg.pts[0], seg.pts[1]);
      out.push(`M${x} ${y}`);
      continue;
    }
    if (seg.cmd === 'L') {
      const [x0, y0, x1, y1] = seg.pts;
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const count = Math.max(1, Math.ceil(dist / step));
      for (let k = 1; k <= count; k++) {
        const t = k / count;
        const [dx, dy] = displace(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
        out.push(`L${dx} ${dy}`);
      }
      continue;
    }
    if (seg.cmd === 'Q') {
      const [x0, y0, x1, y1, x2, y2] = seg.pts;
      const dist = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1);
      const count = Math.max(2, Math.ceil(dist / step));
      for (let k = 1; k <= count; k++) {
        const t = k / count;
        const [dx, dy] = displace(quadAt(x0, x1, x2, t), quadAt(y0, y1, y2, t));
        out.push(`L${dx} ${dy}`);
      }
      continue;
    }
    if (seg.cmd === 'C') {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = seg.pts;
      const dist =
        Math.hypot(x1 - x0, y1 - y0) +
        Math.hypot(x2 - x1, y2 - y1) +
        Math.hypot(x3 - x2, y3 - y2);
      const count = Math.max(3, Math.ceil(dist / step));
      for (let k = 1; k <= count; k++) {
        const t = k / count;
        const [dx, dy] = displace(cubicAt(x0, x1, x2, x3, t), cubicAt(y0, y1, y2, y3, t));
        out.push(`L${dx} ${dy}`);
      }
    }
  }

  return out.join('');
}

export function startBoilLoop(svg: SVGSVGElement): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return () => {};

  const fields = [createField(1337), createField(4242), createField(9001)];
  const amp = BOIL_CONFIG.scale / 2;

  const targetNodes = svg.querySelectorAll<SVGPathElement>(
    '#scene path:not([data-no-boil="true"]), #light-switch path:not([data-no-boil="true"]), #pt-shadow path'
  );

  const entries: Array<{ el: SVGPathElement; frames: [string, string, string]; base: string }> = [];

  targetNodes.forEach((el) => {
    const base = el.getAttribute('d');
    if (!base) return;
    const segs = parsePathSegments(base);
    if (segs.length === 0) return;
    const f0 = buildBoiledFrame(segs, fields[0], amp);
    const f1 = buildBoiledFrame(segs, fields[1], amp);
    const f2 = buildBoiledFrame(segs, fields[2], amp);
    entries.push({ el, frames: [f0, f1, f2], base });
  });

  // Deterministic character jitter for hand-lettered text nodes inside scene (e.g. sign)
  const textNodes = svg.querySelectorAll<SVGTextElement>('#scene text[data-boil-text="true"]');
  const textChars: Array<{ el: SVGTSpanElement; index: number }> = [];
  textNodes.forEach((textEl) => {
    const tspans = textEl.querySelectorAll<SVGTSpanElement>('tspan[data-boil-char="true"]');
    tspans.forEach((span, idx) => textChars.push({ el: span, index: idx }));
  });

  let frame = 0;
  let lastSwap = performance.now();
  let rafId = 0;
  let stopped = false;

  const tick = (now: number) => {
    if (stopped) return;
    const htmlCls = document.documentElement.classList;
    const paused =
      htmlCls.contains('view-about') ||
      htmlCls.contains('sheets-out') ||
      htmlCls.contains('qi-cam') ||
      htmlCls.contains('qi-dark');

    if (!paused && now - lastSwap >= BOIL_CONFIG.every) {
      lastSwap = now;
      frame = (frame + 1) % 3;

      for (let i = 0; i < entries.length; i++) {
        entries[i].el.setAttribute('d', entries[i].frames[frame]);
      }

      for (let i = 0; i < textChars.length; i++) {
        const { el, index } = textChars[i];
        const h1 = Math.sin((index + 1) * 127.1 + frame * 311.7) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const h2 = Math.sin((index + 7) * 269.5 + frame * 183.3) * 43758.5453;
        const r2 = h2 - Math.floor(h2);
        const deg = (r1 - 0.5) * 5; // ±2.5deg
        const ty = (r2 - 0.5) * 1.2; // ±0.6px
        el.style.transform = `rotate(${deg.toFixed(2)}deg) translateY(${ty.toFixed(2)}px)`;
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  return () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    for (const entry of entries) {
      entry.el.setAttribute('d', entry.base);
    }
    for (const item of textChars) {
      item.el.style.transform = '';
    }
  };
}
