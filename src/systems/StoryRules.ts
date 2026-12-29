import type { Game, Scene } from '../types/index.ts';
import { act, sceneById } from './data.ts';
import { seasonOf } from './CalendarSystem.ts';
import { levelOf } from './ConditionSystem.ts';
/** When the main story S00 to S09 is told. The words are in content/scenes/6_journey.txt. Everything here happens at most once a game. */
const seen = (g: Game, id: string) => g.seen[id] !== undefined;
/** How much of the chosen length has been lived, 0 to 100. */
export const lived = (g: Game) => (g.m / g.cfg.months) * 100;
export const tiredOut = (g: Game) => ['risk', 'limit'].includes(levelOf(g.energy, g.stress).id);
/** What the player thinks about at home on the first day of a month. One at a time. */
export function homeTalk(g: Game): Scene | null {
  const kinds = new Set(g.acts.map((a) => act(a.a).cat).filter((c) => c !== 'rest'));
  if (!seen(g, 'v3_S06') && tiredOut(g)) return sceneById('v3_S06');
  if (!seen(g, 'v3_S03') && kinds.size >= 2) return sceneById('v3_S03');
  if (!seen(g, 'v3_S08') && lived(g) >= 80) return sceneById('v3_S08');
  if (!seen(g, 'v3_S05') && !seen(g, 'v3_S05home') && lived(g) >= 55) return sceneById('v3_S05home');
  return null;
}
/** The teacher asks again about dreams, but only when the player really is in the classroom. */
export const classTalk = (g: Game): Scene | null => (!seen(g, 'v3_S05') && !seen(g, 'v3_S05home') && lived(g) >= 35 ? sceneById('v3_S05') : null);
/** The first contest is remembered as it really went. */
export const afterContest = (g: Game, rank: number): Scene | null => (seen(g, 'v3_S04win') || seen(g, 'v3_S04try') ? null : sceneById(rank <= 3 ? 'v3_S04win' : 'v3_S04try'));
export const afterNo = (g: Game): Scene | null => (seen(g, 'v3_S04pass') || g.contests.length ? null : sceneById('v3_S04pass'));
/** The line said at home in the first month of a season. */
export const seasonLine = (g: Game): string | null => { const s = seasonOf(g.m); if (g.m > 0 && seasonOf(g.m - 1) === s) return null; const l = sceneById('v3_S07' + s).s[0]; return 'l' in l ? l.l[2] : null; };
