import type { Game } from '../types/index.ts';
import { TUTORIALS, type Tutorial } from './Game.ts';
import { seasonOf } from './CalendarSystem.ts';
import { ACT, ITEMS } from './data.ts';
/** When each explanation is due. The texts and their order are in tutorials.json. */
const WHEN: Record<string, (g: Game, full: boolean) => boolean> = {
  full: (_, f) => f, /* The story S06 says it when it first happens; the text stays under 도움말. */ never: () => false, friend: (g) => g.met.length > 0, bag: (g) => ITEMS.some((i) => (i.kind === 'gift' || i.kind === 'food') && g.items[i.id] > 0), season: (g) => g.m > 0 && seasonOf(g.m) !== seasonOf(g.m - 1),
  poor: (g) => g.money < 70, unlock: (g) => !g.news.length && ACT.some((a) => a.unlock && g.open.includes(a.id)),
};
export function nextGuide(g: Game, screen: string, full: boolean): Tutorial | undefined {
  if (g.tut.off || g.done) return undefined;
  return TUTORIALS.find((t) => t.screen === screen && g.m + 1 >= t.month && !g.tut.done.includes(t.id) && (!t.when || WHEN[t.when](g, full)) && (!t.after || g.tut.done.includes(t.after)));
}
