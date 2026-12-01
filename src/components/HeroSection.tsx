import { useCallback, useEffect, useRef, useState } from 'react';
import {
  HERO_PROFILE,
  HOVER_LINES,
  LIGHT_SWITCH_PIVOT,
  QUIET_INTRO,
  ROCKER,
  ROLL_PULL,
} from '../config/heroConfig';
import { startBoilLoop } from '../utils/boilEngine';
import { createCaptionController, type CaptionController } from '../utils/captionGlitch';
import { layoutHeroPoster } from '../utils/posterLayout';
import { createRollUnwrapController, type RollUnwrapController } from '../utils/rollUnwrap';
import { createSignFlipController, type SignFlipController } from '../utils/signFlip';
import { HeroIllustration } from './HeroIllustration';
import { Overlays, type ActiveModal } from './Overlays';
import { PosterOverlay } from './PosterOverlay';

const EASE = 'cubic-bezier(.22, 1, .36, 1)';
const PULL = 'cubic-bezier(.6, 0, .25, 1)';

export function HeroSection() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const topRef = useRef<HTMLElement | null>(null);
  const blRef = useRef<HTMLParagraphElement | null>(null);
  const guideRef = useRef<HTMLElement | null>(null);

  const captionCtrlRef = useRef<CaptionController | null>(null);
  const rollCtrlRef = useRef<RollUnwrapController | null>(null);
  const signCtrlRef = useRef<SignFlipController | null>(null);

  const glanceTimerRef = useRef<number>(0);
  const autoGlanceTimerRef = useRef<number>(0);
  const introTimersRef = useRef<number[]>([]);
  const runningAnimsRef = useRef<Animation[]>([]);
  const blKeepNodesRef = useRef<Node[] | null>(null);
  const activeRunRef = useRef<number>(0);
  const introActiveRef = useRef<boolean>(false);

  const [isDark, setIsDark] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const guideText = activeModal ? HERO_PROFILE.guideActive : HERO_PROFILE.guideIdle;

  const relayoutPoster = useCallback(() => {
    layoutHeroPoster(
      svgRef.current,
      blRef.current,
      guideRef.current,
      captionCtrlRef.current
    );
  }, []);

  const clearIntroArtifacts = useCallback(() => {
    for (const id of introTimersRef.current) {
      window.clearTimeout(id);
    }
    introTimersRef.current = [];
    for (const a of runningAnimsRef.current) {
      try {
        a.finish();
        a.cancel();
      } catch {
        // Animation already finished
      }
    }
    runningAnimsRef.current = [];
    if (blRef.current?.dataset.qiAnimating === 'true') {
      delete blRef.current.dataset.qiAnimating;
      if (blKeepNodesRef.current) {
        blRef.current.replaceChildren(...blKeepNodesRef.current);
      }
    }
    blKeepNodesRef.current = null;
    document.querySelectorAll('.qi-light, .qi-veil').forEach((el) => el.remove());
  }, []);

  const scheduleIntroTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    introTimersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    const updateClasses = () => {
      const html = document.documentElement;
      html.classList.toggle('portrait', window.innerHeight > window.innerWidth * 1.05);
      html.classList.toggle(
        'touch',
        window.matchMedia('(hover: none) and (pointer: coarse)').matches
      );
    };
    updateClasses();
    window.addEventListener('resize', updateClasses);
    return () => window.removeEventListener('resize', updateClasses);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.setAttribute('data-palette', 'dark');
      html.classList.add('lights-off');
    } else {
      html.removeAttribute('data-palette');
      html.classList.remove('lights-off');
    }
  }, [isDark]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('view-about', activeModal === 'about');
    html.classList.toggle('sheets-out', activeModal === 'work');
  }, [activeModal]);

  const triggerGlance = useCallback((ms = 1200) => {
    const svg = svgRef.current;
    if (!svg) return;
    const head = svg.querySelector<SVGGElement>('#head');
    if (!head) return;

    if (glanceTimerRef.current) window.clearTimeout(glanceTimerRef.current);
    head.classList.add('glance');
    glanceTimerRef.current = window.setTimeout(() => {
      head.classList.remove('glance');
      glanceTimerRef.current = 0;
    }, ms);
  }, []);

  const animateRocker = useCallback((turningDark: boolean) => {
    const svg = svgRef.current;
    if (!svg) return;
    const topHalf = svg.querySelector<SVGGElement>('.lt-half[data-half="top"] > g');
    const bottomHalf = svg.querySelector<SVGGElement>('.lt-half[data-half="bottom"] > g');
    if (!topHalf || !bottomHalf) return;

    const pressed = turningDark ? bottomHalf : topHalf;
    const popping = turningDark ? topHalf : bottomHalf;
    const origin = `${LIGHT_SWITCH_PIVOT.cx}px ${LIGHT_SWITCH_PIVOT.cy}px`;

    pressed.style.transformOrigin = origin;
    popping.style.transformOrigin = origin;

    pressed.animate([{ transform: 'scale(0.94, 0.86)' }, { transform: 'none' }], {
      duration: Math.round((ROCKER.press + ROCKER.pop) * 1000),
      easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)',
    });

    window.setTimeout(() => {
      popping.animate(
        [
          { transform: 'scale(1, 0.78)', offset: 0 },
          { transform: 'scale(1.054, 1.12)', offset: 0.35 },
          { transform: 'scale(0.982, 0.964)', offset: 0.68 },
          { transform: 'none', offset: 1 },
        ],
        {
          duration: Math.round(ROCKER.pop * 1000),
          easing: 'ease-out',
        }
      );
    }, Math.round(ROCKER.press * 1000));
  }, []);

  /**
   * Exact `spread(C)` from `/lab/type/intro.js`: full-screen dark canvas with
   * expanding `destination-out` radial punch-out + 2 outer faint rings centered on `#light-toggle`.
   */
  const runLightSpreadCanvas = useCallback((runId: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const toggle = svg.querySelector<SVGGElement>('#light-toggle');
    const switchArt = svg.querySelector<SVGGElement>('#light-switch-art');
    if (!toggle || !switchArt) return;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = Math.min(window.devicePixelRatio || 1, 2, 2000 / W);
    const cv = document.createElement('canvas');
    cv.className = 'qi-light';
    cv.width = Math.round(W * k);
    cv.height = Math.round(H * k);
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const tRect = toggle.getBoundingClientRect();
    const r0 = Math.max(8, tRect.height * 0.5);
    const darkColor = '#020d22';

    const heroRect = svg.getBoundingClientRect();
    const ht = getComputedStyle(svg).transform;
    const z = ht && ht !== 'none' ? new DOMMatrix(ht).a : 1;

    const platePaths = Array.from(
      switchArt.querySelectorAll<SVGPathElement>('path')
    )
      .filter((p) => !p.closest('#light-toggle, .lt-half, .lt-copy, clipPath'))
      .map((p) => {
        const m = p.getCTM();
        const s = getComputedStyle(p);
        const d = p.getAttribute('d');
        if (!m || !d) return null;
        return {
          d: new Path2D(d),
          m: [
            m.a * z * k,
            m.b * z * k,
            m.c * z * k,
            m.d * z * k,
            (m.e * z + heroRect.left) * k,
            (m.f * z + heroRect.top) * k,
          ] as [number, number, number, number, number, number],
          stroke: s.stroke,
          width: parseFloat(s.strokeWidth) || 2,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item && item.stroke !== 'none'));

    const draw = (u: number) => {
      const b = toggle.getBoundingClientRect();
      const X = b.left + b.width / 2;
      const Y = b.top + b.height / 2;
      const far = Math.hypot(Math.max(X, W - X), Math.max(Y, H - Y));
      const r = r0 + (far * (1 + QUIET_INTRO.soft) - r0) * u * u * (1.7 - 0.7 * u);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = darkColor;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillRect(0, 0, cv.width, cv.height);

      if (r < tRect.height * 3) {
        for (const p of platePaths) {
          ctx.setTransform(...p.m);
          ctx.strokeStyle = p.stroke;
          ctx.lineWidth = p.width;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke(p.d);
        }
      }

      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = QUIET_INTRO.rings; i >= 0; i--) {
        const R = Math.max(1, r * (1 + i * 0.16) + i * 8);
        const inner = Math.max(0, R * (1 - QUIET_INTRO.soft));
        const g = ctx.createRadialGradient(X, Y, inner, X, Y, R);
        const a = i ? 0.5 / (i + 0.6) : 1;
        g.addColorStop(0, `rgba(0,0,0,${a})`);
        g.addColorStop(1, QUIET_INTRO.soft ? 'rgba(0,0,0,0)' : `rgba(0,0,0,${a})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(X, Y, R, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw(0);
    document.body.appendChild(cv);

    let u = 0;
    let last = 0;
    const frame = (now: number) => {
      if (activeRunRef.current !== runId || !cv.isConnected) {
        cv.remove();
        return;
      }
      u += last ? Math.min(0.05, (now - last) / 1000) / QUIET_INTRO.spread : 0;
      last = now;
      if (u >= 1) {
        cv.remove();
        return;
      }
      draw(u);
      requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }, []);

  const settleIntro = useCallback(() => {
    activeRunRef.current += 1;
    clearIntroArtifacts();
    introActiveRef.current = false;

    const html = document.documentElement;
    html.classList.remove(
      'intro',
      'cap-unstruck',
      'pt-striking',
      'qi',
      'qi-run',
      'qi-dark',
      'qi-wait-sw',
      'qi-wait-art',
      'qi-cam',
      'qi-wait-top',
      'qi-wait-guide',
      'qi-wait-text',
      'qi-set'
    );

    const svg = svgRef.current;
    if (svg) {
      svg.style.transform = '';
      svg.style.transformOrigin = '0px 0px';
    }

    setIsDark(false);
    relayoutPoster();
    captionCtrlRef.current?.strikeCaption(true);
    captionCtrlRef.current?.burst('slogan', { fast: true });
    captionCtrlRef.current?.startAmbientLoop(QUIET_INTRO.demo * 1000);
  }, [clearIntroArtifacts, relayoutPoster]);

  /**
   * Exact `QUIET_INTROS.a` sequence (`closeUpLit` + `spread` + `come` + `handStrike.draw`).
   */
  const runQuietIntro = useCallback(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      settleIntro();
      return;
    }

    const runId = ++activeRunRef.current;
    clearIntroArtifacts();
    relayoutPoster();
    introActiveRef.current = true;

    const html = document.documentElement;
    const svg = svgRef.current;
    const captionCtrl = captionCtrlRef.current;

    captionCtrl?.resetForIntro();
    setIsDark(true);
    html.classList.add(
      'intro',
      'cap-unstruck',
      'qi',
      'qi-run',
      'qi-dark',
      'qi-wait-art',
      'qi-wait-top',
      'qi-wait-guide',
      'qi-wait-text',
      'qi-set'
    );

    // Prepare closeUpLit camera & 4-piece .qi-veil around #light-switch-art
    let playPullBack = () => {};
    let fadeVeil = () => {};

    if (svg) {
      svg.style.transformOrigin = '0 0';
      const swArt = svg.querySelector<SVGGElement>('#light-switch-art');
      const r = swArt?.getBoundingClientRect();
      const h = svg.getBoundingClientRect();
      const t = getComputedStyle(svg).transform;
      const H = t && t !== 'none' ? new DOMMatrix(t) : new DOMMatrix();

      if (r && r.height > 0) {
        const qx = r.left + r.width / 2;
        const qy = r.top + r.height / 2;
        const dx = window.innerWidth / 2 - qx;
        const dy = window.innerHeight / 2 - qy;
        const minSwitchPx = window.innerWidth < 760 ? 80 : 0;
        const S = Math.max(1.01, Math.max(QUIET_INTRO.zoom * window.innerHeight, minSwitchPx) / r.height);
        const n = 40;

        const frames = (L: number, T: number, e = 0, f = 0) =>
          Array.from({ length: n + 1 }, (_, i) => {
            const s = S ** (1 - i / n);
            const k = (s - 1) / (S - 1);
            return {
              transform: `translate(${(e + dx * k + (1 - s) * (qx - L)).toFixed(2)}px, ${(
                f +
                dy * k +
                (1 - s) * (qy - T)
              ).toFixed(2)}px) scale(${s.toFixed(4)})`,
            };
          });

        const opts: KeyframeAnimationOptions = {
          duration: QUIET_INTRO.travel * 1000,
          easing: PULL,
          fill: 'backwards',
        };

        // 4-piece veil surrounding the light switch
        const pad = 6;
        const m = Math.max(window.innerWidth, window.innerHeight);
        const box = { l: h.left - m, t: h.top - m, w: h.width + 2 * m, h: h.height + 2 * m };
        const hole = {
          l: r.left - pad - box.l,
          t: r.top - pad - box.t,
          r: r.right + pad - box.l,
          b: r.bottom + pad - box.t,
        };

        const veil = document.createElement('div');
        veil.className = 'qi-veil';
        veil.hidden = true;
        veil.setAttribute('aria-hidden', 'true');
        veil.innerHTML = '<i></i><i></i><i></i><i></i>';
        const [vTop, vBot, vLeft, vRight] = Array.from(veil.children) as HTMLElement[];
        vTop.style.cssText = `left:0;top:0;width:100%;height:${hole.t}px`;
        vBot.style.cssText = `left:0;top:${hole.b}px;width:100%;bottom:0`;
        vLeft.style.cssText = `left:0;top:${hole.t}px;width:${hole.l}px;height:${hole.b - hole.t}px`;
        vRight.style.cssText = `left:${hole.r}px;top:${hole.t}px;right:0;height:${hole.b - hole.t}px`;
        svg.after(veil);
        veil.style.cssText += `left:0;top:0;width:${box.w}px;height:${box.h}px`;
        veil.hidden = false;
        const at = veil.getBoundingClientRect();
        veil.hidden = true;
        veil.style.left = `${box.l - at.left}px`;
        veil.style.top = `${box.t - at.top}px`;

        const heroAnim = svg.animate(frames(h.left, h.top, H.e, H.f), opts);
        const veilAnim = veil.animate(frames(box.l, box.t), opts);
        heroAnim.pause();
        veilAnim.pause();
        runningAnimsRef.current.push(heroAnim, veilAnim);

        playPullBack = () => {
          html.classList.add('qi-cam');
          heroAnim.play();
          veilAnim.play();
          void heroAnim.finished.then(
            () => html.classList.remove('qi-cam'),
            () => html.classList.remove('qi-cam')
          );
        };

        fadeVeil = () => {
          veil.style.setProperty('--veil', '#f4f4f2');
          veil.hidden = false;
          const fAnim = veil.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: QUIET_INTRO.fade * 1000,
            easing: PULL,
            fill: 'forwards',
          });
          runningAnimsRef.current.push(fAnim);
          void fAnim.finished.then(
            () => veil.remove(),
            () => {}
          );
        };
      }
    }

    // Beat 1: Dark switch click (`dark: 0.5s`)
    scheduleIntroTimer(() => {
      if (activeRunRef.current !== runId) return;
      animateRocker(false);
    }, QUIET_INTRO.dark * 1000);

    // Beat 2: Light spreads (`dark + click`)
    scheduleIntroTimer(() => {
      if (activeRunRef.current !== runId) return;
      runLightSpreadCanvas(runId);
      html.classList.remove('qi-dark', 'qi');
      setIsDark(false);
    }, (QUIET_INTRO.dark + QUIET_INTRO.click) * 1000);

    // Beat 3: Camera pull-back + veil fade (`dark + press`)
    const tTravelStart = (QUIET_INTRO.dark + QUIET_INTRO.press) * 1000;
    scheduleIntroTimer(() => {
      if (activeRunRef.current !== runId) return;
      playPullBack();
      html.classList.remove('qi-wait-art');
      fadeVeil();
    }, tTravelStart);

    // Beat 4: Camera lands -> sunglasses glance + HUD rise + caption glitch + strike
    const tLand = tTravelStart + QUIET_INTRO.travel * 1000;
    scheduleIntroTimer(() => {
      if (activeRunRef.current !== runId) return;
      triggerGlance(QUIET_INTRO.lookTime * 1000);

      // Top bar, guide, and bottom-left bio rise (`drop: 0.45s`)
      html.classList.remove('qi-wait-top', 'qi-wait-guide', 'qi-wait-text');
      const dropMs = QUIET_INTRO.drop * 1000;

      if (topRef.current) {
        topRef.current.querySelectorAll<HTMLElement>('p').forEach((p) => {
          const a = p.animate(
            [
              { opacity: 0, transform: 'translateY(-65%)', clipPath: 'inset(65% -8px 0 -8px)' },
              { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 -8px 0 -8px)' },
            ],
            { duration: dropMs, easing: EASE }
          );
          runningAnimsRef.current.push(a);
        });
      }

      if (guideRef.current) {
        const a = guideRef.current.animate(
          [
            { opacity: 0, translate: '0 8px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: dropMs, easing: EASE }
        );
        runningAnimsRef.current.push(a);
      }

      const bl = blRef.current;
      if (bl) {
        const keep = Array.from(bl.childNodes);
        blKeepNodesRef.current = keep;
        bl.dataset.qiAnimating = 'true';
        const lineAnims: Animation[] = [];
        const wrapped = keep
          .filter((n) => n.nodeName !== 'BR')
          .map((n, idx) => {
            const outer = document.createElement('span');
            outer.style.cssText = 'display: block; overflow: hidden';
            if (n instanceof HTMLElement && n.classList.contains('pt-head')) {
              outer.style.padding = '0.5em 0';
              outer.style.margin = '-0.5em 0';
            }
            const inner = document.createElement('span');
            inner.style.display = 'block';
            inner.append(n.nodeType === 1 ? n.cloneNode(true) : n.textContent || '');
            outer.append(inner);
            const a = inner.animate(
              [
                { opacity: 0, transform: 'translateY(130%)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: dropMs, delay: idx * 35, easing: EASE, fill: 'backwards' }
            );
            lineAnims.push(a);
            runningAnimsRef.current.push(a);
            return outer;
          });
        bl.replaceChildren(...wrapped);
        void Promise.all(lineAnims.map((a) => a.finished.catch(() => {}))).then(() => {
          if (activeRunRef.current === runId && bl.dataset.qiAnimating === 'true' && blKeepNodesRef.current) {
            delete bl.dataset.qiAnimating;
            bl.replaceChildren(...blKeepNodesRef.current);
            blKeepNodesRef.current = null;
            relayoutPoster();
          }
        });
      }

      // Glitch caption in (`caption: 0.5s`)
      scheduleIntroTimer(() => {
        if (activeRunRef.current !== runId) return;
        html.classList.remove('qi-set', 'intro');
        captionCtrl?.burst('plain', {
          durationMs: QUIET_INTRO.glitch * 1000,
          buzz: QUIET_INTRO.buzz,
          fromEmpty: true,
        });

        // Draw curved bezier strike + handwritten "idea" (`strike: 0.8s`)
        scheduleIntroTimer(() => {
          if (activeRunRef.current !== runId) return;
          captionCtrl?.burst('slogan', { fast: true });
          captionCtrl?.strikeCaption(false);
          html.classList.remove('qi-run');
          introActiveRef.current = false;
          captionCtrl?.startAmbientLoop(QUIET_INTRO.demo * 1000);
        }, QUIET_INTRO.strike * 1000);
      }, QUIET_INTRO.caption * 1000);
    }, tLand);
  }, [animateRocker, clearIntroArtifacts, relayoutPoster, runLightSpreadCanvas, scheduleIntroTimer, settleIntro, triggerGlance]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const stopBoil = startBoilLoop(svg);

    const rollGroup = svg.querySelector<SVGGElement>('#roll');
    if (rollGroup) {
      rollCtrlRef.current = createRollUnwrapController(rollGroup);
    }

    const signGroup = svg.querySelector<SVGGElement>('#poop-sign');
    if (signGroup) {
      signCtrlRef.current = createSignFlipController(signGroup);
    }

    captionCtrlRef.current = createCaptionController(svg);

    let rafId = 0;
    const scheduleRelayout = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        relayoutPoster();
      });
    };

    window.addEventListener('resize', scheduleRelayout);
    void document.fonts?.ready.then(scheduleRelayout);

    const ptEl = blRef.current?.closest('.pt');
    const resizeObs = ptEl ? new ResizeObserver(scheduleRelayout) : null;
    if (ptEl && resizeObs) {
      resizeObs.observe(ptEl);
    }

    const scheduleGlance = (delayMs: number) => {
      autoGlanceTimerRef.current = window.setTimeout(() => {
        if (!introActiveRef.current) {
          triggerGlance(900);
        }
        scheduleGlance(9000 + Math.random() * 7000);
      }, delayMs);
    };
    scheduleGlance(6000);

    const skipIfRunning = (e: Event) => {
      if (!introActiveRef.current) return;
      if (e instanceof KeyboardEvent && /^(Tab|Shift|Meta|Control|Alt)$/.test(e.key)) return;
      settleIntro();
    };
    window.addEventListener('pointerdown', skipIfRunning, true);
    window.addEventListener('keydown', skipIfRunning, true);

    relayoutPoster();
    runQuietIntro();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleRelayout);
      resizeObs?.disconnect();
      window.removeEventListener('pointerdown', skipIfRunning, true);
      window.removeEventListener('keydown', skipIfRunning, true);
      clearIntroArtifacts();
      if (glanceTimerRef.current) window.clearTimeout(glanceTimerRef.current);
      if (autoGlanceTimerRef.current) window.clearTimeout(autoGlanceTimerRef.current);
      stopBoil();
      rollCtrlRef.current?.destroy();
      signCtrlRef.current?.destroy();
      captionCtrlRef.current?.destroy();
    };
  }, [clearIntroArtifacts, relayoutPoster, runQuietIntro, settleIntro, triggerGlance]);

  const handleCharacterHover = useCallback((hovered: boolean) => {
    svgRef.current?.classList.toggle('reveal', hovered);
    captionCtrlRef.current?.setHoverTarget(hovered ? HOVER_LINES.character : null);
  }, []);

  const handleRollHover = useCallback((hovered: boolean) => {
    rollCtrlRef.current?.pullTo(hovered ? ROLL_PULL.length : 0);
    captionCtrlRef.current?.setHoverTarget(hovered ? HOVER_LINES.roll : null);
  }, []);

  const handleSignHover = useCallback((hovered: boolean) => {
    captionCtrlRef.current?.setHoverTarget(hovered ? HOVER_LINES['poop-sign'] : null);
  }, []);

  const handleFlushHover = useCallback((hovered: boolean) => {
    captionCtrlRef.current?.setHoverTarget(hovered ? HOVER_LINES.flush : null);
  }, []);

  const handleRollClick = useCallback(() => {
    triggerGlance(1200);
    setActiveModal('work');
  }, [triggerGlance]);

  const handleSignClick = useCallback(() => {
    signCtrlRef.current?.flip();
  }, []);

  const handleFlushClick = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.classList.add('flushing');
    window.setTimeout(() => svg.classList.remove('flushing'), 800);
    window.setTimeout(() => triggerGlance(1400), 350);
    window.setTimeout(() => runQuietIntro(), 450);
  }, [runQuietIntro, triggerGlance]);

  const handleLightSwitchClick = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      animateRocker(next);
      return next;
    });
  }, [animateRocker]);

  return (
    <>
      <HeroIllustration
        svgRef={svgRef}
        isDark={isDark}
        onCharacterHover={handleCharacterHover}
        onCharacterClick={() => setActiveModal('about')}
        onRollHover={handleRollHover}
        onRollClick={handleRollClick}
        onSignHover={handleSignHover}
        onSignClick={handleSignClick}
        onFlushHover={handleFlushHover}
        onFlushClick={handleFlushClick}
        onLightSwitchClick={handleLightSwitchClick}
      />

      <PosterOverlay
        topRef={topRef}
        blRef={blRef}
        guideRef={guideRef}
        guideText={guideText}
        onHomeClick={() => {
          if (activeModal) {
            setActiveModal(null);
          } else {
            runQuietIntro();
          }
        }}
      />

      <Overlays active={activeModal} onClose={() => setActiveModal(null)} />
    </>
  );
}
