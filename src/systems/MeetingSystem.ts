import type { Expr, Game, Meet, NpcId, SItem, Step } from '../types/index.ts';
import DATA from '../data/meetings.json';
import JOBS from '../data/npc-jobs.json';
import places from '../data/places.json';
import { CAREERS, FRIENDS, npc, sceneById } from './data.ts';
import { test } from './StatSystem.ts';
import { ctxOf, isLove } from './RelationshipSystem.ts';
import { pickOne, rand } from '../utils/rng.ts';
/** Meetings by appointment. Three things are kept apart: an invitation (`g.invite`), which only waits for an answer; an appointment (`g.date`), which exists only after the player has said yes or has asked; and meeting somebody by chance, which is neither. */
type Said = [Expr, string]; interface Talk { l: Said; c: { t: string; r: Said }[] }
interface Voice { hi: Record<string, Said[]>; bye: Record<string, Said[]>; at: Record<string, Said>; career: Talk[]; life: Talk[]; love: Talk[] }
const M = DATA as unknown as { place: Record<string, { in: string; ask: string; c: { t: string; r: string; fx: string }[] }>; me: { hi: Record<string, Said[]>; bye: Record<string, Said[]> }; npc: Record<NpcId, Voice> };
const PLACE = places as { id: string; name: string; scene: string }[];
export const DATE_LOCS = Object.keys(M.place);
/** How the two speak to each other: a 아는 사이, f 친구, c 가까운 친구, l 서로 좋아하는 사이. */
export const closeness = (g: Game, f: NpcId): 'a' | 'f' | 'c' | 'l' => (isLove(g, f) ? 'l' : g.aff[f] >= 50 ? 'c' : g.aff[f] >= 25 ? 'f' : 'a');
/** Where this friend likes to go: their usual places first. */
export const likesToGo = (f: NpcId): string[] => [...DATE_LOCS.filter((l) => npc(f).places!.includes(l)), ...DATE_LOCS.filter((l) => !npc(f).places!.includes(l))];
/** A friend may ask to meet: at most one at a time, only friends, never while something is already agreed. Saying nothing costs nothing. */
export function invitation(g: Game): Meet | null {
  if (g.date || g.invite || g.m + 1 >= g.cfg.months) return null;
  const l = FRIENDS.filter((f) => g.met.includes(f) && g.aff[f] >= 25 && g.m - (g.seen['asked_' + f] ?? -9) >= 3); if (!l.length || rand(g) > 0.45) return null;
  const f = pickOne(g, l.flatMap((x) => (isLove(g, x) ? [x, x, x] : [x]))), own = likesToGo(f); g.seen['asked_' + f] = g.m;
  return { npc: f, loc: rand(g) < 0.75 ? pickOne(g, own.slice(0, 4)) : pickOne(g, own), due: g.m };
}
/** The one of a list that was used least, so that nothing comes again before everything else has been said. */
function least<T>(g: Game, key: string, l: T[]): T { const n = (i: number) => g.seen[`${key}${i}`] ?? 0, m = Math.min(...l.map((_, i) => n(i))), i = pickOne(g, l.map((_, i) => i).filter((i) => n(i) === m)); g.seen[`${key}${i}`] = m + 1; return l[i]; }
/** Puts one meeting together: greeting, something to do at that very place, two conversations with answers, and a farewell. The relationship grows once, at the end. */
export function dateScene(g: Game, f: NpcId, loc: string): Step {
  const V = M.npc[f], P = M.place[loc], t = closeness(g, f), say = (who: string, [e, x]: Said): SItem => ({ l: [who, e, x] }), say0 = (x: string): SItem => ({ l: ['-', 'normal', x] }), key = (k: string) => `dt:${f}:${k}`;
  const place = PLACE.find((p) => p.id === loc)!, talk = (k: 'career' | 'life' | 'love'): SItem[] => { const x = least(g, key(k), V[k]); return [say(f, x.l), { c: x.c.map((c, i) => ({ t: c.t, fx: ['', 'soc+1', 'conf+1'][i] ?? '', s: [say(f, c.r)] })) }]; };
  const missed = g.flags.includes('missed_' + f); g.flags = g.flags.filter((x) => x !== 'missed_' + f);
  const second = t === 'l' ? (((g.dates[f] ?? 0) % 3 === 2) ? 'life' : 'love') : 'life', rel = t === 'l' ? 7 : t === 'c' ? 6 : 5;
  const s: SItem[] = [say0(P.in), say(f, least(g, key('hi' + t), V.hi[t])), say('me', least(g, 'dt:me:hi' + t, M.me.hi[t])),
    ...(missed ? [say('me', ['worry', '지난번에는 못 나와서 미안해. 기다렸지?']), say(f, ['normal', '조금 기다렸어. 그래도 말해 줘서 괜찮아. 오늘 만났잖아.'])] : []),
    say0(P.ask), { c: P.c.map((c) => ({ t: c.t, fx: c.fx, s: [say0(c.r)] })) }, say(f, V.at[loc]), ...talk((g.dates[f] ?? 0) % 2 ? second : 'career'), ...talk((g.dates[f] ?? 0) % 2 ? 'career' : second),
    { fx: `${f}+${rel} stress-6 energy-4` }, say0('어느새 돌아갈 시간이 되었다.'), say(f, least(g, key('bye' + t), V.bye[t])), say('me', least(g, 'dt:me:bye' + t, M.me.bye[t]))];
  return { k: 'scene', id: 'date_' + f, todo: structuredClone(s), src: s, bg: place.scene, fx: [], here: { loc, who: f }, name: `${sceneById('date_' + f).title}: ${place.name}` };
}
export interface Job { id: string; w: number; up: [string, number][]; near?: string; epi?: string; love?: string }
export const jobsOf = (f: string) => (JOBS as unknown as Record<string, Job[]>)[f] ?? [];
/** How likely each future is in this game: who they are, how close the two became, and where time was spent together. */
export function odds(g: Game, f: NpcId): { id: string; p: number }[] {
  const ctx = { ...ctxOf(g), ['story_' + f]: g.story[f] }, l = jobsOf(f).map((j) => ({ id: j.id, p: j.w * j.up.reduce((a, [c, v]) => a * (test(g, c, ctx) ? v : 1), 1) })), sum = l.reduce((a, x) => a + x.p, 0);
  return l.map((x) => ({ ...x, p: x.p / sum }));
}
/** Drawn once, on the last day, for everybody the player knows. */
export function futureJobs(g: Game): Record<string, string> {
  const out: Record<string, string> = {}; for (const f of FRIENDS) if (g.met.includes(f)) { let r = rand(g); const l = odds(g, f); out[f] = (l.find((x) => (r -= x.p) < 0) ?? l[0]).id; } return out;
}
/** The friend's story after school. Games that ended before this existed keep the words they had. */
export function future(g: Game, f: NpcId, how: 'love' | 'close' | 'near') {
  const n = npc(f), j = jobsOf(f).find((x) => x.id === g.jobs?.[f]) ?? jobsOf(f)[0], c = CAREERS.find((x) => x.id === j.id)!;
  return { career: c, text: (how === 'love' ? j.love ?? n.epiLove : how === 'close' ? j.epi ?? n.epi : j.near ?? n.epiNear)! };
}
