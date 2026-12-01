import {
  CODE_BOX,
  FIX_HAND,
  GLITCH_CONFIG,
  QUIET_INTRO,
  STRIKE_CONFIG,
  type HeroHoverLine,
} from '../config/heroConfig';

export type CaptionMode = 'slogan' | 'code' | 'hover' | 'plain';

export interface CaptionController {
  burst: (
    toMode: CaptionMode,
    options?: {
      fast?: boolean;
      buzz?: number;
      hoverLine?: HeroHoverLine;
      durationMs?: number;
      fromEmpty?: boolean;
    }
  ) => void;
  placeStrike: () => void;
  strikeCaption: (instant?: boolean) => void;
  resetForIntro: () => void;
  startAmbientLoop: (initialDelayMs?: number) => void;
  stopAmbientLoop: () => void;
  setHoverTarget: (line: HeroHoverLine | null) => void;
  setCaptionHovered: (hovered: boolean) => void;
  destroy: () => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function rnd(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function createCaptionController(svg: SVGSVGElement): CaptionController {
  const captionText = svg.querySelector<SVGTextElement>('#caption');
  const captionHit = svg.querySelector<SVGRectElement>('#caption-hit');
  const strikeGroup = svg.querySelector<SVGGElement>('#pt-strike');
  const strikePath = svg.querySelector<SVGPathElement>('#pt-strike path');
  const fixText = svg.querySelector<SVGTextElement>('#pt-strike .pt-fix');
  const codeGroup = svg.querySelector<SVGGElement>('#caption-code-group');
  const codeRect = svg.querySelector<SVGRectElement>('#caption-code-group rect');
  const codeText = svg.querySelector<SVGTextElement>('#caption-code-group text');
  const hoverText = svg.querySelector<SVGTextElement>('#caption-hover');
  const glitchLayer = svg.querySelector<SVGGElement>('#caption-glitch');
  const defs = svg.querySelector<SVGDefsElement>('defs');

  let currentMode: CaptionMode = 'slogan';
  let currentHoverLine: HeroHoverLine | null = null;
  let captionHovered = false;
  let burstTimer = 0;
  let ambientTimer = 0;
  let demoRevertTimer = 0;
  let struck = false;
  let destroyed = false;

  const sliceClipRects: SVGRectElement[] = [];
  if (defs) {
    for (let i = 0; i < GLITCH_CONFIG.slices; i++) {
      let cp = defs.querySelector<SVGClipPathElement>(`#glitch-clip-${i}`);
      if (!cp) {
        cp = document.createElementNS(SVG_NS, 'clipPath');
        cp.setAttribute('id', `glitch-clip-${i}`);
        const r = document.createElementNS(SVG_NS, 'rect');
        cp.appendChild(r);
        defs.appendChild(cp);
      }
      const rect = cp.querySelector<SVGRectElement>('rect');
      if (rect) sliceClipRects.push(rect);
    }
  }

  /**
   * Places the curved hand-drawn bezier strikethrough & tilted "idea" fix
   * directly over the struck caption word using `STRIKE_CONFIG` & `FIX_HAND`.
   */
  const placeStrike = () => {
    if (!captionText || !strikePath) return;
    const struckSpan = captionText.querySelector<SVGTSpanElement>('.struck');
    const word = struckSpan?.textContent || 'solution';
    const full = captionText.textContent || '';
    const idx = full.indexOf(word);
    if (idx < 0) return;

    const em = parseFloat(captionText.getAttribute('font-size') || '35.135');
    const yAttr = parseFloat(captionText.getAttribute('y') || '162');

    try {
      const startX = captionText.getStartPositionOfChar(idx).x;
      const endX = captionText.getEndPositionOfChar(idx + word.length - 1).x;

      const x0 = startX - STRIKE_CONFIG.left * em;
      const x1 = endX + STRIKE_CONFIG.right * em;
      const w = x1 - x0;
      const y = yAttr - STRIKE_CONFIG.lift * em;
      const t = (STRIKE_CONFIG.tilt * em) / 2;
      const b = STRIKE_CONFIG.bow * em;

      const pts = [
        x0,
        y + t,
        x0 + w * 0.3,
        y + t * 0.1 - b * 1.6,
        x0 + w * 0.62,
        y - t * 0.1 + b * 1.4,
        x1,
        y - t,
      ].map((n) => n.toFixed(2));

      const k = captionText.getScreenCTM()?.a || 1;
      strikePath.setAttribute(
        'stroke-width',
        String(Math.max(2, Math.round(STRIKE_CONFIG.width * k)) / k)
      );
      strikePath.setAttribute('d', `M${pts[0]} ${pts[1]}C${pts.slice(2).join(' ')}`);

      if (fixText) {
        const mx = (startX + endX) / 2 + FIX_HAND.dx * em;
        const fy = yAttr - FIX_HAND.lift * em;
        fixText.setAttribute('x', mx.toFixed(2));
        fixText.setAttribute('y', fy.toFixed(2));
        fixText.setAttribute('font-size', (FIX_HAND.size * em).toFixed(2));
        fixText.setAttribute(
          'transform',
          `rotate(${FIX_HAND.tilt} ${mx.toFixed(2)} ${fy.toFixed(2)})`
        );
      }
    } catch {
      // SVG not yet laid out
    }
  };

  const sizeCodeBadge = () => {
    if (!codeText || !codeRect || !captionText) return;
    const capX = captionText.getAttribute('x') || '893.3';
    const capY = captionText.getAttribute('y') || '192';
    const capSize = parseFloat(captionText.getAttribute('font-size') || '27.6');
    codeText.setAttribute('x', capX);
    codeText.setAttribute('y', capY);
    codeText.setAttribute('font-size', (capSize * 0.84).toFixed(2));
    try {
      const box = codeText.getBBox();
      if (box.width > 0) {
        const px = capSize * CODE_BOX.padX;
        const py = capSize * CODE_BOX.padY;
        codeRect.setAttribute('x', (box.x - px).toFixed(2));
        codeRect.setAttribute('y', (box.y - py).toFixed(2));
        codeRect.setAttribute('width', (box.width + px * 2).toFixed(2));
        codeRect.setAttribute('height', (box.height + py * 2).toFixed(2));
        codeRect.setAttribute('rx', String(CODE_BOX.radius));
      }
    } catch {
      // Ignore before layout
    }
  };

  const renderHoverLine = (line: HeroHoverLine) => {
    if (!hoverText) return;
    hoverText.replaceChildren();

    const t1 = document.createElementNS(SVG_NS, 'tspan');
    t1.textContent = line.prefix;
    hoverText.appendChild(t1);

    const t2 = document.createElementNS(SVG_NS, 'tspan');
    t2.textContent = line.highlight;
    t2.setAttribute('fill', 'var(--accent)');
    hoverText.appendChild(t2);

    if (line.suffix) {
      const t3 = document.createElementNS(SVG_NS, 'tspan');
      t3.textContent = line.suffix;
      hoverText.appendChild(t3);
    }
  };

  const applyVisibility = (mode: CaptionMode) => {
    currentMode = mode;
    const showSlogan = mode === 'slogan' || mode === 'plain';
    const showCode = mode === 'code';
    const showHover = mode === 'hover';

    if (captionText) captionText.style.opacity = showSlogan ? '1' : '0';
    if (strikeGroup) {
      strikeGroup.style.display = mode === 'slogan' && struck ? '' : 'none';
    }
    if (codeGroup) {
      codeGroup.style.opacity = showCode ? '1' : '0';
      if (showCode) sizeCodeBadge();
    }
    if (hoverText) {
      hoverText.style.opacity = showHover ? '1' : '0';
    }
  };

  const clearGlitchLayer = () => {
    if (glitchLayer) glitchLayer.replaceChildren();
  };

  const getCaptionBBox = () => {
    const target =
      currentMode === 'code' && codeRect
        ? codeRect
        : currentMode === 'hover' && hoverText
          ? hoverText
          : captionText;
    if (target) {
      try {
        const b = target.getBBox();
        if (b.width > 0) return b;
      } catch {
        // Fallback below
      }
    }
    return { x: 675, y: 115, width: 380, height: 60 };
  };

  const getCloneTextSource = (): SVGTextElement | null => {
    if (currentMode === 'code') return codeText;
    if (currentMode === 'hover') return hoverText;
    return captionText;
  };

  const burst: CaptionController['burst'] = (toMode, options = {}) => {
    if (destroyed) return;
    if (burstTimer) {
      window.clearInterval(burstTimer);
      burstTimer = 0;
    }

    if (toMode === 'hover' && options.hoverLine) {
      renderHoverLine(options.hoverLine);
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !GLITCH_CONFIG.on) {
      applyVisibility(toMode);
      clearGlitchLayer();
      return;
    }

    const durMs =
      options.durationMs ??
      (options.fast ? GLITCH_CONFIG.hoverTime * 1000 : GLITCH_CONFIG.time * 1000);
    const buzz = options.buzz ?? 1;
    const fromEmpty = options.fromEmpty ?? false;

    if (!fromEmpty) {
      applyVisibility(toMode);
    }

    const box = getCaptionBBox();
    const yStart = box.y - 4;
    const totalH = box.height + 8;
    const sliceH = totalH / GLITCH_CONFIG.slices;

    for (let i = 0; i < sliceClipRects.length; i++) {
      const r = sliceClipRects[i];
      r.setAttribute('x', (box.x - 80).toFixed(2));
      r.setAttribute('y', (yStart + i * sliceH).toFixed(2));
      r.setAttribute('width', (box.width + 160).toFixed(2));
      r.setAttribute('height', (sliceH + 0.6).toFixed(2));
    }

    const startTime = performance.now();
    const frameInterval = 1000 / GLITCH_CONFIG.fps;
    const isDark = document.documentElement.getAttribute('data-palette') === 'dark';

    const renderFrame = () => {
      if (destroyed || !glitchLayer) return;
      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / durMs);

      if (t >= 1) {
        window.clearInterval(burstTimer);
        burstTimer = 0;
        clearGlitchLayer();
        applyVisibility(toMode);
        return;
      }

      if (fromEmpty && t > 0.35) {
        applyVisibility(toMode);
      }

      const k = Math.pow(1 - t, 1.6);
      glitchLayer.replaceChildren();

      const sourceText = getCloneTextSource();
      if (sourceText) {
        const ghostOpacities = [0.28, 0.18];
        for (let g = 0; g < 2; g++) {
          const clone = sourceText.cloneNode(true) as SVGTextElement;
          clone.removeAttribute('id');
          clone.style.opacity = String(ghostOpacities[g]);
          clone.style.mixBlendMode = isDark ? 'screen' : 'multiply';
          const dir = g === 0 ? -1 : 1;
          const gx = dir * GLITCH_CONFIG.spread * buzz * k * rnd(0.6, 1.2);
          const gy = rnd(-0.6, 0.6) * k;
          clone.setAttribute('transform', `translate(${gx.toFixed(2)} ${gy.toFixed(2)})`);
          glitchLayer.appendChild(clone);
        }

        for (let s = 0; s < sliceClipRects.length; s++) {
          if (Math.random() < 0.45 * k + 0.1) {
            const sliceGroup = document.createElementNS(SVG_NS, 'g');
            sliceGroup.setAttribute('clip-path', `url(#glitch-clip-${s})`);
            const sx = rnd(-1, 1) * GLITCH_CONFIG.shift * buzz * k;
            const sy = rnd(-1.5, 1.5) * k;
            const clone = sourceText.cloneNode(true) as SVGTextElement;
            clone.removeAttribute('id');
            clone.style.opacity = '0.9';
            clone.setAttribute('transform', `translate(${sx.toFixed(2)} ${sy.toFixed(2)})`);
            sliceGroup.appendChild(clone);
            glitchLayer.appendChild(sliceGroup);
          }
        }
      }

      const blockCount = Math.max(
        1,
        Math.round(GLITCH_CONFIG.blocks * buzz * k * rnd(0.3, 1.4))
      );
      for (let b = 0; b < blockCount; b++) {
        const rect = document.createElementNS(SVG_NS, 'rect');
        const w = rnd(6, 40);
        const h = rnd(1.5, 6);
        const bx = rnd(box.x - 10, box.x + box.width - w + 10);
        const by = rnd(box.y - 2, box.y + box.height - h + 2);
        rect.setAttribute('x', bx.toFixed(2));
        rect.setAttribute('y', by.toFixed(2));
        rect.setAttribute('width', w.toFixed(2));
        rect.setAttribute('height', h.toFixed(2));
        rect.setAttribute('fill', Math.random() < 0.6 ? 'var(--ink)' : 'var(--paper)');
        rect.setAttribute('opacity', (0.75 * k + 0.15).toFixed(2));
        glitchLayer.appendChild(rect);
      }
    };

    renderFrame();
    burstTimer = window.setInterval(renderFrame, frameInterval);
  };

  /**
   * Exact `handStrike().draw()` from options.js: quadratic ease-out stroke draw
   * followed by left-to-right clip-path write-in on `.pt-fix` ("idea").
   */
  const strikeCaption = (instant = false) => {
    placeStrike();
    struck = true;
    if (strikeGroup) {
      strikeGroup.style.display = currentMode === 'slogan' ? '' : 'none';
    }
    if (!strikePath) return;

    if (instant) {
      strikePath.removeAttribute('stroke-dasharray');
      if (fixText) fixText.style.clipPath = '';
      document.documentElement.classList.remove('cap-unstruck', 'pt-striking');
      return;
    }

    const html = document.documentElement;
    const len = strikePath.getTotalLength() + 2;
    const time = 240;
    const t0 = performance.now();

    html.classList.add('pt-striking');
    strikePath.setAttribute('stroke-dasharray', `0 ${len * 2}`);
    if (fixText) fixText.style.clipPath = 'inset(0 100% 0 0)';

    const writeFix = () => {
      if (!fixText || destroyed) return;
      const w0 = performance.now();
      const dur = time * 1.4;
      const onFrame = (now: number) => {
        if (destroyed) return;
        const v = Math.min(1, Math.max(0, now - w0) / dur);
        fixText.style.clipPath =
          v < 1 ? `inset(-50% ${((1 - v) * 100).toFixed(1)}% -50% -10%)` : '';
        if (v < 1) requestAnimationFrame(onFrame);
      };
      requestAnimationFrame(onFrame);
    };

    const step = (now: number) => {
      if (destroyed) return;
      const u = Math.min(1, Math.max(0, now - t0) / time);
      strikePath.setAttribute('stroke-dasharray', `${len * (1 - (1 - u) ** 2)} ${len * 2}`);
      if (u < 1 && html.classList.contains('cap-unstruck')) {
        requestAnimationFrame(step);
        return;
      }
      strikePath.removeAttribute('stroke-dasharray');
      html.classList.remove('cap-unstruck', 'pt-striking');
      if (u < 1) {
        if (fixText) fixText.style.clipPath = '';
      } else {
        window.setTimeout(writeFix, 0);
      }
    };

    requestAnimationFrame(step);
  };

  const resetForIntro = () => {
    struck = false;
    stopAmbientLoop();
    document.documentElement.classList.add('cap-unstruck');
    if (strikeGroup) strikeGroup.style.display = 'none';
    if (fixText) fixText.style.clipPath = 'inset(0 100% 0 0)';
    if (captionText) captionText.style.opacity = '0';
    if (codeGroup) codeGroup.style.opacity = '0';
    if (hoverText) hoverText.style.opacity = '0';
    clearGlitchLayer();
  };

  const hasTextSelection = () => {
    const sel = window.getSelection();
    return Boolean(sel && sel.toString().length > 0);
  };

  const scheduleNextAmbient = (delayMs?: number) => {
    if (destroyed) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const wait = delayMs ?? rnd(QUIET_INTRO.again * 1000, QUIET_INTRO.againMax * 1000);

    ambientTimer = window.setTimeout(() => {
      if (destroyed) return;
      if (captionHovered || currentHoverLine || hasTextSelection()) {
        scheduleNextAmbient();
        return;
      }

      burst('code', { durationMs: GLITCH_CONFIG.time * 1000 });
      demoRevertTimer = window.setTimeout(() => {
        if (destroyed || captionHovered || currentHoverLine) return;
        burst('slogan', { fast: true });
        scheduleNextAmbient();
      }, QUIET_INTRO.code * 1000);
    }, wait);
  };

  const startAmbientLoop = (initialDelayMs = QUIET_INTRO.demo * 1000) => {
    stopAmbientLoop();
    scheduleNextAmbient(initialDelayMs);
  };

  const stopAmbientLoop = () => {
    if (ambientTimer) {
      window.clearTimeout(ambientTimer);
      ambientTimer = 0;
    }
    if (demoRevertTimer) {
      window.clearTimeout(demoRevertTimer);
      demoRevertTimer = 0;
    }
  };

  const setHoverTarget = (line: HeroHoverLine | null) => {
    currentHoverLine = line;
    if (line) {
      burst('hover', { fast: true, hoverLine: line });
    } else if (captionHovered) {
      burst('code', { fast: true });
    } else {
      burst('slogan', { fast: true });
    }
  };

  const setCaptionHovered = (hovered: boolean) => {
    captionHovered = hovered;
    if (hovered) {
      burst('code', { fast: true });
    } else if (!currentHoverLine) {
      burst('slogan', { fast: true });
    }
  };

  const handleSelectionChange = () => {
    if (hasTextSelection() && currentMode !== 'plain' && !currentHoverLine && !captionHovered) {
      applyVisibility('plain');
    } else if (!hasTextSelection() && currentMode === 'plain') {
      applyVisibility('slogan');
    }
  };

  document.addEventListener('selectionchange', handleSelectionChange);
  placeStrike();
  sizeCodeBadge();

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!destroyed) {
        placeStrike();
        sizeCodeBadge();
      }
    });
  }

  const onCapEnter = () => setCaptionHovered(true);
  const onCapLeave = () => setCaptionHovered(false);

  if (captionHit) {
    captionHit.addEventListener('mouseenter', onCapEnter);
    captionHit.addEventListener('mouseleave', onCapLeave);
  }
  if (captionText) {
    captionText.addEventListener('mouseenter', onCapEnter);
    captionText.addEventListener('mouseleave', onCapLeave);
  }

  return {
    burst,
    placeStrike,
    strikeCaption,
    resetForIntro,
    startAmbientLoop,
    stopAmbientLoop,
    setHoverTarget,
    setCaptionHovered,
    destroy: () => {
      destroyed = true;
      stopAmbientLoop();
      if (burstTimer) window.clearInterval(burstTimer);
      document.removeEventListener('selectionchange', handleSelectionChange);
      captionHit?.removeEventListener('mouseenter', onCapEnter);
      captionHit?.removeEventListener('mouseleave', onCapLeave);
      captionText?.removeEventListener('mouseenter', onCapEnter);
      captionText?.removeEventListener('mouseleave', onCapLeave);
    },
  };
}
