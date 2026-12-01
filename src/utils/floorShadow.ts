import { FLOOR_SHADOW } from '../config/heroConfig';

const OVAL: ReadonlyArray<[number, number]> = [
  [-356, -0.5],
  [-356, -36.5],
  [-188, -53.5],
  [2, -53.5],
  [202, -53.5],
  [356, -40.5],
  [356, -11.5],
  [356, 31.5],
  [172, 53.5],
  [-18, 53.5],
  [-208, 53.5],
  [-356, 35.5],
  [-356, -0.5],
];

/**
 * Generates the exact hatched oval floor shadow path from `FLOOR_SHADOW`
 * (`options.js:drawFloorShadow`), providing weight under the toilet and character.
 */
export function buildFloorShadowPath(): string {
  const S = FLOOR_SHADOW;
  const rad = (S.rotate * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);

  const pts = OVAL.map(([x, y]): [number, number] => {
    const a = (x * S.w) / 712;
    const b = (y * S.h) / 107;
    return [S.x + a * c - b * s, S.y + a * s + b * c];
  });

  const edge: Array<[number, number]> = [];
  for (const i of [0, 3, 6, 9]) {
    const [a, b, cp, d] = pts.slice(i, i + 4);
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      const u = 1 - t;
      edge.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * cp[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * cp[1] + t * t * t * d[1],
      ]);
    }
  }

  const lean = Math.tan((S.slant * Math.PI) / 180);
  const key = ([x, y]: [number, number]) => x + lean * y;
  const keys = edge.map(key);
  const rnd = (n: number) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return (v - Math.floor(v) - 0.5) * 2 * S.rag;
  };
  const fmt = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

  const minK = Math.min(...keys);
  const maxK = Math.max(...keys);
  let d = '';
  let n = 0;

  for (let x0 = minK + S.gap / 2; x0 < maxK; x0 += S.gap) {
    const ys: number[] = [];
    for (let i = 0; i < edge.length; i++) {
      const j = (i + 1) % edge.length;
      if ((keys[i] - x0) * (keys[j] - x0) < 0) {
        ys.push(edge[i][1] + ((edge[j][1] - edge[i][1]) * (x0 - keys[i])) / (keys[j] - keys[i]));
      }
    }
    if (ys.length < 2) continue;
    const top = Math.min(...ys) + rnd(++n);
    const end = Math.max(...ys) + rnd(++n);
    if (end - top > 3) {
      d += `M${fmt([x0 - lean * end, end])}L${fmt([x0 - lean * top, top])}`;
    }
  }

  return d;
}
