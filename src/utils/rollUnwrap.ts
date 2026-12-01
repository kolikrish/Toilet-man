import { ROLL_PULL, ROLL_WORD } from '../config/heroConfig';

/**
 * Exact resting silhouette path for `#roll-sheet` from jackylo.design.
 */
export const ROLL_REST =
  'M368.3 496.4L373.7 496.1L379.2 495.6L384.2 494.6L389.2 494.2L394.2 493.6L398.9 493.6L403.1 493L408 492.6L413 492.4L418.2 492.3L423.3 492L428.3 491.6L433.5 491L438.3 490.4L443.4 489.7L448.1 489.3L452.8 488.7L458 488.3L462.6 487.8C465 487.7 467.2 487.6 469.2 487.9C471.1 488.3 472.9 489.2 474.8 490C477 490.6 479.1 491.5 480.9 492.7C482.5 493.9 483.9 495.2 485.1 496.7C486.2 498.2 487.2 500.1 488.3 502.1C489.7 503.9 490.6 505.6 491 507.3C491.6 508.9 492.3 510.8 493 513C493.6 515.3 493.5 518 493.1 520.8C493.1 523.5 493.4 525.9 493.6 528.4C493.5 531.1 493.4 534 493.6 536.5C493.7 538.9 493.6 541.3 493.5 544C493.6 546.6 493.6 549 493.4 551.3C493.5 553.6 493.9 555.9 494.2 558.2C494.3 560.4 494.4 562.4 494.6 564.5C494.8 566.8 494.9 568.9 494.9 570.8C494.6 572.7 494.3 574.8 494.2 576.8C494.2 578.6 494.2 580.4 494 582.4C493.6 584.5 493.2 586.6 493 588.6C492.9 590.7 492.7 592.5 492.6 594.4C492.8 596.5 493 598.6 493.2 600.7C493.2 602.5 493.5 604.5 493.8 606.8C494 609.3 494.1 611.7 494.4 613.9C494.8 616.1 495.2 618.2 495.7 620.2C496.3 621.9 496.9 623.7 497.2 625.7L492.3 626L487.8 625.4L482.9 624.7L478.2 624.1L473.4 623.6L469.5 625.2L465.3 627.1L461.4 629L457.6 631.3L452.9 630.1L448.3 629.3L443.8 628.1L439.4 626.9L434.6 625.4L430.2 627.4L426.1 630.1L421.9 633.1L417.9 635.5L413.4 634.1L409.2 633.2L405.1 631.9L400.9 630.5L396.6 629.5L393.1 632.3L389.7 635.8L386.8 638.6L383.7 641.3L380.7 644.5C380.1 641.8 379.4 639.2 378.9 636.5C378.9 633.9 379 631.7 379 629.3C378.5 626.8 378.1 624.6 377.8 622.3C377.8 620.1 377.9 618.2 378 616.3C378 614.3 377.9 612.3 377.8 610.5C377.6 608.3 377.3 606.2 377.2 603.8C377.3 601.4 377.6 599.2 377.8 597.1C377.9 595.2 377.8 593.3 377.8 591.1L372.8 592.2L368 593.3L368.1 588.2L369.3 583.7L369.8 578.8L370.1 574.1L370.1 569L369.7 564L369.3 559.3L368.8 554.2L368.5 549.7L368.5 544.9L368.9 539.8L369 535.5L369 530.9L368.8 526L368.7 521.5L368.6 516.5L368.5 511.5L368.3 506.5L368.1 501.5L368.3 496.4Z';

const PAIR_RE = /(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g;

/**
 * Derive pulled sheet silhouette by smoothly stretching the lower hanging sheet
 * (`y > 594` along the drop section) downward by `ROLL_PULL.length` (80 units).
 */
function buildDrawnPath(): string {
  return ROLL_REST.replace(PAIR_RE, (_m, xs, ys) => {
    const x = Number(xs);
    const y = Number(ys);
    if (y > 595) {
      const weight = Math.min(1, (y - 595) / 28);
      return `${x} ${(y + ROLL_PULL.length * weight).toFixed(1)}`;
    }
    return `${x} ${y}`;
  });
}

const ROLL_DRAWN = buildDrawnPath();
const NUM_RE = /-?\d*\.?\d+(?:e[-+]?\d+)?/g;

function extractNumbers(pathStr: string): number[] {
  return (pathStr.match(NUM_RE) ?? []).map(Number);
}

const REST_NUMS = extractNumbers(ROLL_REST);
const DRAWN_NUMS = extractNumbers(ROLL_DRAWN);

function interpolatePath(t: number): string {
  let idx = 0;
  return ROLL_REST.replace(NUM_RE, () => {
    const a = REST_NUMS[idx] ?? 0;
    const b = DRAWN_NUMS[idx] ?? a;
    idx++;
    return (a + (b - a) * t).toFixed(2);
  });
}

export interface RollUnwrapController {
  pullTo: (target: number) => void;
  destroy: () => void;
}

export function createRollUnwrapController(rollGroup: SVGGElement): RollUnwrapController {
  const sheet = rollGroup.querySelector<SVGPathElement>('#roll-sheet');
  const perf1 = rollGroup.querySelector<SVGPathElement>('[data-layer="Perforation 1"]');
  const perf2 = rollGroup.querySelector<SVGPathElement>('[data-layer="Perforation 2"]');
  const wordGroup = rollGroup.querySelector<SVGGElement>('[data-layer="Pulled-out word"]');
  const stripUses = Array.from(rollGroup.querySelectorAll<SVGUseElement>('use[data-roll-strip]'));

  let a = 0;
  let v = 0;
  let target = 0;
  let rafId = 0;
  let destroyed = false;

  const applyUnwrap = (pullAmount: number) => {
    const t = Math.max(0, Math.min(1.15, pullAmount / ROLL_PULL.length));

    if (sheet) {
      sheet.setAttribute('d', interpolatePath(t));
    }

    if (perf1) {
      perf1.style.visibility = pullAmount > 6 ? 'visible' : 'hidden';
      perf1.setAttribute('transform', `translate(0 ${(pullAmount - ROLL_PULL.length).toFixed(2)})`);
    }

    if (perf2) {
      perf2.setAttribute('transform', `translate(0 ${(pullAmount - ROLL_PULL.length).toFixed(2)})`);
    }

    if (wordGroup) {
      const gx = ROLL_WORD.x + (ROLL_WORD.pulledX - ROLL_WORD.x) * t;
      wordGroup.setAttribute('transform', `translate(${gx.toFixed(2)} ${ROLL_WORD.axis}) rotate(${ROLL_WORD.rotate})`);
    }

    // 14-strip cylinder unwrap math matching captured transform progression
    const { size, at, drop, radius, strips } = ROLL_WORD;
    const stripH = (size * 1.15) / strips;
    const baseTop = -size * 0.88;

    for (let k = 0; k < stripUses.length; k++) {
      const useEl = stripUses[k];
      const frac = k / (strips - 1);
      const bandCenter = baseTop + k * stripH;
      const unwrap = Math.max(0, Math.min(1, (pullAmount - at * (1 - frac)) / (ROLL_PULL.length - at)));
      const arc = (bandCenter / radius) * (1 - unwrap);
      const scaleY = Math.max(0.28, Math.cos(arc) * (0.3775 + (0.8645 - 0.3775) * (1 - frac * 0.6) + unwrap * 0.45));
      const clampedScaleY = Math.min(1, scaleY);
      const ty = -28.25 - frac * 6.54 * (1 - unwrap) + pullAmount * 0.72 + drop * unwrap;

      useEl.setAttribute(
        'transform',
        `translate(0 ${ty.toFixed(2)}) scale(1 ${clampedScaleY.toFixed(4)})`
      );
    }
  };

  const step = () => {
    if (destroyed) return;
    v = (v + (target - a) * ROLL_PULL.spring) * ROLL_PULL.damp;
    a += v;

    applyUnwrap(a);

    if (Math.abs(target - a) < 0.05 && Math.abs(v) < 0.05) {
      a = target;
      v = 0;
      applyUnwrap(a);
      rafId = 0;
      return;
    }

    rafId = requestAnimationFrame(step);
  };

  const pullTo = (nextTarget: number) => {
    target = nextTarget;
    if (!rafId && !destroyed) {
      rafId = requestAnimationFrame(step);
    }
  };

  applyUnwrap(0);

  return {
    pullTo,
    destroy: () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
    },
  };
}
