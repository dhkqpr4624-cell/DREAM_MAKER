import data from '../data/stations.json';
import { art } from './places.ts';
import { type Dir, type Pose, groupOf } from './avatar.ts';
type Row = { st: [number, number, Dir, Pose][]; n: [string, number, number, Dir, Pose[], number?][] };
const S = data as unknown as Record<string, Row>;
export interface Station { x: number; y: number; dir: Dir; pose: Pose }
/** Where the player works during attempt i of an activity, and who else is there. All positions are floor units. */
export const station = (id: string, i: number): Station => { const l = (S[id] ?? S.st_free).st, [x, y, dir, pose] = l[i % l.length]; return { x, y, dir, pose }; };
export const crew = (id: string) => (S[id] ?? S.st_free).n;
export const seated = (p: Pose) => groupOf(p) === 'seat';
const SIT_FAIL = ['SitFail', 'SitSigh'], FAIL = ['FailHead', 'Scratch', 'FailSlump'], WIN = ['Win', 'Nod', 'Win'], TIRED = new Set(['sf_sport', 'wk_mart', 'wk_shelter']);
/** The reaction depends on the work, the attempt and whether the player is sitting. */
export function reaction(id: string, i: number, ok: boolean): Pose { const p = station(id, i).pose, h = i + id.length; if (p === 'Sleep') return 'Sleep'; if (seated(p)) return ok ? 'SitWin' : SIT_FAIL[h % 2]; if (!ok && TIRED.has(id) && h % 2) return 'Pant'; return ok ? WIN[h % 3] : FAIL[h % 3]; }

/** A free place to stand near the player, clear of furniture and of the people already there. Floor units. */
export function freeSpot(n: string, me: [number, number], taken: [number, number][]): [number, number] {
  const B = art(n)?.b ?? [], ok = ([x, y]: [number, number]) => x > 14 && y > 14 && x < 236 && y < 236 && !B.some(([a, b, w, d]) => x > a - 9 && y > b - 9 && x < a + w + 9 && y < b + d + 9) && [me, ...taken].every(([a, b]) => Math.hypot(a - x, b - y) > 27);
  for (const r of [40, 52, 64, 78, 94]) for (let i = 0; i < 12; i++) { const a = 0.4 + (i * Math.PI) / 6, p: [number, number] = [me[0] + Math.cos(a) * r, me[1] + Math.sin(a) * r]; if (ok(p)) return p; }
  return [me[0] + 40, me[1] + 30];
}
