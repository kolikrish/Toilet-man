import { HERO_PROFILE, POSTER_LAYOUT } from '../config/heroConfig';
import type { CaptionController } from './captionGlitch';

interface RectBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

let measureCanvasCtx: CanvasRenderingContext2D | null = null;

function getMeasureCtx(): CanvasRenderingContext2D | null {
  if (!measureCanvasCtx && typeof document !== 'undefined') {
    measureCanvasCtx = document.createElement('canvas').getContext('2d');
  }
  return measureCanvasCtx;
}

/**
 * Temporarily fast-forwards active WAAPI transform animations on `.hero`
 * while measuring resting layout bounds, then restores playback time.
 */
export function atRest<T>(svg: SVGSVGElement, fn: () => T): T {
  const camAnims = (svg.getAnimations?.() || []).filter((anim) => {
    const effect = anim.effect as KeyframeEffect | null;
    return effect?.getKeyframes?.().some((kf) => 'transform' in kf);
  });
  const savedTimes = camAnims.map((a) => a.currentTime);
  camAnims.forEach((a) => {
    const end = a.effect?.getComputedTiming().endTime;
    if (typeof end === 'number' && Number.isFinite(end)) {
      a.currentTime = end;
    }
  });
  try {
    return fn();
  } finally {
    camAnims.forEach((a, i) => {
      a.currentTime = savedTimes[i] ?? null;
    });
  }
}

/**
 * Computes the screen bounding box of an element inside the SVG at rest.
 */
export function artRect(svg: SVGSVGElement, el: Element | null): RectBox | null {
  if (!el) return null;
  return atRest(svg, () => {
    const parentGroup = (['#scene', '#wall'] as const)
      .map((sel) => svg.querySelector<SVGGElement>(sel))
      .find((g) => g?.contains(el));

    if (!parentGroup) {
      const anims = el.getAnimations?.() || [];
      const saved = anims.map((a) => a.currentTime);
      anims.forEach((a) => {
        const end = a.effect?.getComputedTiming().endTime;
        if (typeof end === 'number' && Number.isFinite(end)) {
          a.currentTime = end;
        }
      });
      const r = el.getBoundingClientRect();
      anims.forEach((a, i) => {
        a.currentTime = saved[i] ?? null;
      });
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      };
    }

    const svgCTM = svg.getScreenCTM();
    const parentCTM = parentGroup.getScreenCTM();
    const graphics = el as SVGGraphicsElement;
    const elCTM = graphics.getScreenCTM?.();
    if (!svgCTM || !parentCTM || !elCTM || typeof graphics.getBBox !== 'function') {
      const r = el.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      };
    }

    const M = svgCTM.multiply(parentCTM.inverse()).multiply(elCTM);
    const b = graphics.getBBox();
    const pts = [
      new DOMPoint(b.x, b.y).matrixTransform(M),
      new DOMPoint(b.x + b.width, b.y).matrixTransform(M),
      new DOMPoint(b.x, b.y + b.height).matrixTransform(M),
      new DOMPoint(b.x + b.width, b.y + b.height).matrixTransform(M),
    ];
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const left = Math.min(...xs);
    const right = Math.max(...xs);
    const top = Math.min(...ys);
    const bottom = Math.max(...ys);
    return {
      left,
      right,
      top,
      bottom,
      width: right - left,
      height: bottom - top,
    };
  });
}

function wrapLines(words: string, width: number, font: string): string[] {
  const pen = getMeasureCtx();
  if (!pen) return [words];
  pen.font = font;

  const fit = (w: number) =>
    words.split(/\s+/).reduce<string[]>((out, word) => {
      if (!word) return out;
      const last = out[out.length - 1];
      if (last && pen.measureText(`${last} ${word}`).width <= w) {
        out[out.length - 1] = `${last} ${word}`;
      } else {
        out.push(word);
      }
      return out;
    }, []);

  const targetCount = fit(width).length;
  let lo = 0;
  let hi = Math.max(1, width);
  while (hi - lo > 1) {
    const mid = (lo + hi) / 2;
    if (fit(mid).length > targetCount) lo = mid;
    else hi = mid;
  }
  return fit(hi);
}

function buildBioNodes(head: string, bodyLines: string[]): Node[] {
  const nodes: Node[] = [];
  const b = document.createElement('b');
  b.className = 'pt-head';
  b.textContent = head;
  nodes.push(b);

  for (const line of bodyLines) {
    nodes.push(document.createElement('br'));
    const span = document.createElement('span');
    span.textContent = line || '\u00a0';
    nodes.push(span);
  }
  return nodes;
}

function setHeroVars(size: number, yVh: number) {
  const st = document.documentElement.style;
  st.setProperty('--hero-h', size.toFixed(3));
  st.setProperty('--hero-y', `calc(${yVh.toFixed(4)} * var(--vh))`);
}

function layoutCornerBio(
  svg: SVGSVGElement,
  bl: HTMLParagraphElement,
  guide: HTMLElement | null
) {
  bl.style.top = '';
  bl.style.bottom = '';

  const isNarrow = window.innerWidth <= 760;
  if (isNarrow) {
    setHeroVars(POSTER_LAYOUT.heroSize, POSTER_LAYOUT.heroY);
    bl.style.left = '';
    if (bl.dataset.qiAnimating !== 'true') {
      bl.replaceChildren(...buildBioNodes(HERO_PROFILE.bioHead, [HERO_PROFILE.bioLine2, HERO_PROFILE.bioLine3]));
    }
    return;
  }

  const ptEl = bl.closest<HTMLElement>('.pt');
  const st = getComputedStyle(bl);
  const em = parseFloat(st.fontSize) || 18.58;
  const m = (ptEl ? parseFloat(getComputedStyle(ptEl).getPropertyValue('--m')) : 0) || 22;
  const box = bl.offsetParent?.getBoundingClientRect() || { left: 0, top: 0 };

  const pen = getMeasureCtx();
  const font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
  let bear = 0;
  if (pen) {
    pen.font = font;
    const firstChar = (HERO_PROFILE.bioHead || ' ').trim()[0] || 'D';
    bear = -(pen.measureText(firstChar).actualBoundingBoxLeft || 0);
  }
  bl.style.left = `${(m - bear - box.left).toFixed(2)}px`;

  // Target baseline matches the bottom-center guide's text baseline
  const guideOffsetParentRect = guide?.offsetParent?.getBoundingClientRect();
  const want =
    guide && guideOffsetParentRect
      ? guide.offsetTop +
        guideOffsetParentRect.top +
        guide.offsetHeight / 2 +
        0.36 * (parseFloat(getComputedStyle(guide).fontSize) || 13)
      : window.innerHeight - m;

  setHeroVars(POSTER_LAYOUT.heroSize, POSTER_LAYOUT.heroY);

  const heroRect = atRest(svg, () => svg.getBoundingClientRect());
  if (!heroRect.width || !heroRect.height) return;

  const cy = heroRect.top + heroRect.height / 2;
  const shadowOrChar = artRect(
    svg,
    svg.querySelector('#pt-shadow') || svg.querySelector('#character')
  );
  const floor = shadowOrChar ? shadowOrChar.bottom : heroRect.bottom;
  const eff = Math.min(POSTER_LAYOUT.heroSize, (heroRect.height / window.innerHeight) * 100);
  const cx = heroRect.left + heroRect.width / 2;

  const wallThings = ['#light-switch', '#poop-sign', '#roll', '#tank']
    .map((sel) => artRect(svg, svg.querySelector(sel)))
    .filter((r): r is RectBox => Boolean(r && r.width > 0));

  const rightBound = Math.max(cx + 1, ...wallThings.map((r) => r.right));
  const farLeftBound = Math.min(cx - 1, ...wallThings.map((r) => r.left));
  const most = Math.min(
    1,
    (window.innerWidth - m - cx) / Math.max(1, rightBound - cx),
    (cx - m) / Math.max(1, cx - farLeftBound)
  );

  const vhPx = (document.body.clientHeight || window.innerHeight) / 100;
  const place = (k: number) => {
    const newSize = eff * k;
    const newY =
      POSTER_LAYOUT.heroY +
      (((1 - k) * (floor - cy)) / Math.max(1, vhPx)) * POSTER_LAYOUT.sink;
    setHeroVars(newSize, newY);
  };

  const gap = POSTER_LAYOUT.cornerGap * em;
  const topForLines = (n: number) =>
    want - em * POSTER_LAYOUT.textLineHeight * (n + POSTER_LAYOUT.headSize) - em * 0.5;
  const hint = guide?.querySelector<HTMLElement>('.g-hint') || guide;

  const edge = (n: number) => {
    const lineTop = topForLines(n);
    const blockers: Array<{ id: string; rect: RectBox }> = [];
    for (const sel of ['#character', '#tank', '#roll', '#pt-shadow', '[data-layer="Flower"]']) {
      const el = svg.querySelector(sel);
      const r = artRect(svg, el);
      if (r && r.width > 0 && r.bottom > lineTop) {
        blockers.push({ id: el?.id || sel, rect: r });
      }
    }

    const xs = blockers.map(({ id, rect: r }) => {
      if (id !== 'pt-shadow') return r.left;
      const a = r.width / 2;
      const b = (r.bottom - r.top) / 2;
      const midY = r.top + b;
      const y = Math.max(midY, lineTop);
      const d = Math.min(1, (y - midY) / Math.max(1, b));
      return r.left + a - a * Math.sqrt(Math.max(0, 1 - d * d));
    });

    const hintLeft = hint ? hint.getBoundingClientRect().left : window.innerWidth;
    return Math.min(window.innerWidth, hintLeft - em, ...xs);
  };

  const words = `${HERO_PROFILE.bioLine2} ${HERO_PROFILE.bioLine3}`.trim();
  const headEl = bl.querySelector<HTMLElement>('.pt-head');
  const headW = headEl?.getBoundingClientRect().width || 0;

  const widthFor = (n: number) => {
    let lo = 0;
    let hi = POSTER_LAYOUT.textMeasure * em;
    if (wrapLines(words, hi, font).length > n) return Infinity;
    while (hi - lo > 1) {
      const mid = (lo + hi) / 2;
      if (wrapLines(words, mid, font).length > n) lo = mid;
      else hi = mid;
    }
    return hi;
  };

  const fit = (n: number) => Math.max(headW, widthFor(n)) <= edge(n) - m - gap;
  const minK = Math.min((POSTER_LAYOUT.shrink * POSTER_LAYOUT.heroSize) / Math.max(1, eff), most);

  if (most < 1) place(most);
  for (const n of [2, 3]) {
    if (fit(n)) break;
    place(minK);
    if (!fit(n)) {
      if (n === 3) break;
      place(most);
      continue;
    }
    let lo = minK;
    let hi = most;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      place(mid);
      if (fit(n)) lo = mid;
      else hi = mid;
    }
    place(lo);
    break;
  }

  const fits = [2, 3, 4, 5, 6].find((n) => widthFor(n) <= edge(n) - m - gap) ?? 6;
  const maxWrapW = Math.max(12 * em, Math.min(POSTER_LAYOUT.textMeasure * em, edge(fits) - m - gap));
  const wrapped = wrapLines(words, maxWrapW, font);

  if (bl.dataset.qiAnimating !== 'true') {
    bl.style.top = 'auto';
    bl.style.bottom = '';
    bl.replaceChildren(...buildBioNodes(HERO_PROFILE.bioHead, wrapped));
  }
}

function layoutCaption(
  svg: SVGSVGElement,
  bl: HTMLParagraphElement | null,
  guide: HTMLElement | null,
  captionCtrl: CaptionController | null
) {
  const cap = svg.querySelector<SVGTextElement>('#caption');
  const capHover = svg.querySelector<SVGTextElement>('#caption-hover');
  const codeText = svg.querySelector<SVGTextElement>('#caption-code-group text');
  const capHit = svg.querySelector<SVGRectElement>('#caption-hit');
  if (!cap) return;

  const ctm = atRest(svg, () => svg.getScreenCTM());
  if (!ctm || ctm.a <= 0) return;

  const blEm = bl ? parseFloat(getComputedStyle(bl).fontSize) || 18.58 : 18.58;
  const isNarrow = window.innerWidth <= 760;

  let targetScreenX: number;
  let targetScreenY: number;
  let targetSizePx: number;

  if (!isNarrow) {
    const hair = artRect(
      svg,
      svg.querySelector('[data-layer="Hair"]') || svg.querySelector('#character')
    );
    const tank = artRect(svg, svg.querySelector('#tank'));
    if (!hair || !tank) return;

    targetSizePx = Math.max(blEm, POSTER_LAYOUT.artMinSize * ctm.a);
    targetScreenX = hair.right + targetSizePx * POSTER_LAYOUT.beside + POSTER_LAYOUT.sloganDx;
    targetScreenY = tank.top - targetSizePx * POSTER_LAYOUT.over;
  } else {
    targetSizePx = Math.max(16, blEm);
    const ph = svg.querySelector('#photo');
    const phRect = ph ? artRect(svg, ph) : artRect(svg, svg.querySelector('#character'));
    const foot = phRect ? phRect.bottom : ctm.f + 780 * ctm.d;
    const guideRect = guide?.getBoundingClientRect();
    const gTop = guideRect ? guideRect.top : window.innerHeight - 40;
    const cx = guideRect ? guideRect.left + guideRect.width / 2 : window.innerWidth / 2;
    const rawW = (cap.getComputedTextLength() / (parseFloat(cap.getAttribute('font-size') || '28') || 28)) * targetSizePx;
    const clear = Math.min(14, Math.max(0, (gTop - foot - targetSizePx * 0.69) / 2));
    const y = foot + (gTop - foot) * POSTER_LAYOUT.platePos + targetSizePx * 0.36;
    targetScreenX = Math.max(16, cx - rawW / 2);
    targetScreenY = Math.max(y, foot + clear + targetSizePx * 0.69);
  }

  const svgX = (targetScreenX - ctm.e) / ctm.a;
  const svgY = (targetScreenY - ctm.f) / ctm.d;
  const svgFontSize = targetSizePx / ctm.a;

  const sx = svgX.toFixed(2);
  const sy = svgY.toFixed(2);
  const sf = svgFontSize.toFixed(2);

  cap.setAttribute('x', sx);
  cap.setAttribute('y', sy);
  cap.setAttribute('font-size', sf);

  if (capHover) {
    capHover.setAttribute('x', sx);
    capHover.setAttribute('y', sy);
    capHover.setAttribute('font-size', sf);
  }
  if (codeText) {
    codeText.setAttribute('x', sx);
    codeText.setAttribute('y', sy);
  }

  if (capHit) {
    try {
      const bb = cap.getBBox();
      if (bb.width > 0) {
        const padX = svgFontSize * 0.55;
        const padTop = svgFontSize * 1.45;
        const padBot = svgFontSize * 0.45;
        capHit.setAttribute('x', (bb.x - padX).toFixed(2));
        capHit.setAttribute('y', (bb.y - padTop).toFixed(2));
        capHit.setAttribute('width', (bb.width + padX * 2).toFixed(2));
        capHit.setAttribute('height', (bb.height + padTop + padBot).toFixed(2));
      }
    } catch {
      // Ignore if unrendered
    }
  }

  captionCtrl?.placeStrike();
}

/**
 * Aligns `.pt .bl`, responsive `--hero-h` / `--hero-y`, and `#caption` + `#pt-strike`
 * to match `jackylo.design`'s exact geometry.
 */
export function layoutHeroPoster(
  svg: SVGSVGElement | null,
  bl: HTMLParagraphElement | null,
  guide: HTMLElement | null,
  captionCtrl: CaptionController | null
) {
  if (!svg || !bl) return;
  layoutCornerBio(svg, bl, guide);
  layoutCaption(svg, bl, guide, captionCtrl);
}
