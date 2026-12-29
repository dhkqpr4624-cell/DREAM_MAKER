/** The random state lives in the save, so reloading never rerolls anything. */
export function rand(g: { rng: number }): number {
  g.rng = (g.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(g.rng ^ (g.rng >>> 15), 1 | g.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const pickOne = <T,>(g: { rng: number }, a: T[]): T => a[Math.floor(rand(g) * a.length)];
