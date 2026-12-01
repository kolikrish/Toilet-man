import { POOP_FLIP } from '../config/heroConfig';

const NAIL_X = 76;
const NAIL_Y = 18;
const LEFT_ATTACH = [39.4, 92.6] as const;
const RIGHT_ATTACH = [144.4, 67.4] as const;
const TILT_DEG = 18;

function hermite(g: number): number {
  const c = Math.max(0, Math.min(1, g));
  return c * c * (3 - 2 * c);
}

export interface SignFlipController {
  flip: () => void;
  destroy: () => void;
}

export function createSignFlipController(signGroup: SVGGElement): SignFlipController {
  const board = signGroup.querySelector<SVGGElement>('#poop-board');
  const flipGroup = signGroup.querySelector<SVGGElement>('#poop-flip');
  const leftString = signGroup.querySelector<SVGPathElement>('[data-layer="Vector 90"]');
  const rightString = signGroup.querySelector<SVGPathElement>('[data-layer="Vector 91"]');
  const leftBase = leftString?.getAttribute('d') ?? '';
  const rightBase = rightString?.getAttribute('d') ?? '';

  let angle = 0;
  let speed = 0;
  let target = 0;
  let isBack = false;
  let holdTimer = 0;
  let rafId = 0;
  let lastTime = 0;
  let destroyed = false;

  const applyAngle = (deg: number) => {
    if (!flipGroup) return;
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);

    flipGroup.setAttribute(
      'transform',
      `translate(${NAIL_X},${NAIL_Y}) rotate(${-TILT_DEG}) matrix(${c.toFixed(4)}, ${(
        POOP_FLIP.depth * s
      ).toFixed(4)}, 0, 1, 0, 0) rotate(${TILT_DEG}) translate(${-NAIL_X},${-NAIL_Y})`
    );

    const showingBack = c < 0;
    if (showingBack !== isBack) {
      isBack = showingBack;
      signGroup.classList.toggle('back', isBack);
    }

    if (Math.abs(deg) < 0.3) {
      if (leftString && leftBase) leftString.setAttribute('d', leftBase);
      if (rightString && rightBase) rightString.setAttribute('d', rightBase);
      return;
    }

    const lx = NAIL_X + (LEFT_ATTACH[0] - NAIL_X) * c;
    const ly = LEFT_ATTACH[1];
    const rx = NAIL_X + (RIGHT_ATTACH[0] - NAIL_X) * c;
    const ry = RIGHT_ATTACH[1];
    const crossProgress = hermite((Math.abs(s) - (0.5 - POOP_FLIP.cross)) / (2 * POOP_FLIP.cross));
    const bow = crossProgress * 6 * Math.sign(s || 1);

    if (leftString) {
      const mx = (NAIL_X + lx) / 2 + bow;
      const my = (NAIL_Y + ly) / 2;
      leftString.setAttribute(
        'd',
        `M${NAIL_X} ${NAIL_Y}Q${mx.toFixed(2)} ${my.toFixed(2)} ${lx.toFixed(2)} ${ly}`
      );
    }
    if (rightString) {
      const mx = (NAIL_X + rx) / 2 - bow;
      const my = (NAIL_Y + ry) / 2;
      rightString.setAttribute(
        'd',
        `M${NAIL_X} ${NAIL_Y}Q${mx.toFixed(2)} ${my.toFixed(2)} ${rx.toFixed(2)} ${ry}`
      );
    }
  };

  const step = (now: number) => {
    if (destroyed) return;
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    speed += (POOP_FLIP.stiff * (target - angle) - POOP_FLIP.damp * speed) * dt;
    angle += speed * dt;
    applyAngle(angle);

    if (Math.abs(target - angle) < 0.25 && Math.abs(speed) < 0.8) {
      angle = target;
      speed = 0;
      applyAngle(angle);
      rafId = 0;
      lastTime = 0;
      return;
    }

    rafId = requestAnimationFrame(step);
  };

  const triggerSpring = (nextTarget: number, kickDir: number) => {
    target = nextTarget;
    speed += POOP_FLIP.kick * kickDir;
    if (!rafId && !destroyed) {
      lastTime = 0;
      rafId = requestAnimationFrame(step);
    }
  };

  const flip = () => {
    if (holdTimer) {
      window.clearTimeout(holdTimer);
      holdTimer = 0;
    }

    if (board) {
      board.classList.remove('swinging');
      void board.getBBox();
      board.classList.add('swinging');
    }

    const nextTarget = target === 0 ? 180 : 0;
    triggerSpring(nextTarget, nextTarget === 180 ? 1 : -1);

    if (nextTarget === 180) {
      holdTimer = window.setTimeout(() => {
        if (!destroyed && target === 180) {
          triggerSpring(0, -1);
        }
      }, POOP_FLIP.hold + 1200);
    }
  };

  return {
    flip,
    destroy: () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (holdTimer) window.clearTimeout(holdTimer);
    },
  };
}
