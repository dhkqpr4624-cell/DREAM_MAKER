import type { Activity, Choice, Delta, Game, Here, NpcId, Scene } from '../types/index.ts';
import places from '../data/places.json';
import { BAL, FRIENDS, LINES, act, item, npc, sceneById } from './data.ts';
import { add, test } from './StatSystem.ts';
import { prof } from './ProgressSystem.ts';
import { pickOne, rand } from '../utils/rng.ts';
import { monthOf, seasonOf, stageOf } from './CalendarSystem.ts';
/** 25, 50 and 70 are where the friendship stages of the script begin. The last step only opens a few more daily lines. */
export const tierOf = (v: number) => (v >= 85 ? 4 : v >= 70 ? 3 : v >= 50 ? 2 : v >= 25 ? 1 : 0);
export const TIER = ['아는 사이', '친구', '가까운 친구', '소중한 친구', '소중한 친구'];
/** Which route of the script each friend was given. See docs/STORY_MAP.md. */
export const CODE: Record<NpcId, string> = { junho: 'JH', siwoo: 'SY', seoyeon: 'JA', harin: 'MJ', yuna: 'YN', doyun: 'DY' };
export const route = (f: NpcId, n: number) => sceneById(`v3_${CODE[f]}0${n}`);
export const isLove = (g: Game, f: string) => g.flags.includes('love_' + f);
export const bond = (g: Game, f: NpcId) => (isLove(g, f) ? '서로 좋아하는 사이' : g.flags.includes('pal_' + f) ? '가장 친한 친구' : TIER[tierOf(g.aff[f])]);
export const ctxOf = (g: Game, extra: Record<string, string | number> = {}) => ({ y: stageOf(g) + 1, mo: monthOf(g.m), season: seasonOf(g.m), p: ((g.m + 1) / g.cfg.months) * 100, ...extra });
/** A fixed number for this game, so routines never change when a save is reloaded. */
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
const PLACE = places as { id: string; scene: string }[];
const canMeet = (g: Game, f: NpcId, at: string) => g.met.includes(f) || !npc(f).meetAt || npc(f).meetAt!.includes(at);
/** Where a story can be told. Older stories name one place; some fit anywhere. */
const spots = (s: Scene): string[] | null => s.at ?? (s.kind === 'story' ? [s.bg] : null);
const fits = (s: Scene, bg?: string) => { const l = spots(s); return !l || (!!bg && l.includes(bg)); };
/** Where this friend spends the month, whether or not the player knows them. Whoever has been spoken to stays put until the month ends. Someone with something to say waits where it can be said. */
function placeOf(g: Game, f: NpcId): string {
  const stay = g.talked.find((t) => t.startsWith(f + '@')); if (stay) return stay.slice(f.length + 1);
  const p = npc(f).places!, usual = p[(g.m * 7 + FRIENDS.indexOf(f) * 3 + (g.m >> 1)) % p.length], s = readyStory(g, f), l = s && spots(s);
  if (!l || l.includes(PLACE.find((x) => x.id === usual)!.scene)) return usual;
  return p.find((x) => l.includes(PLACE.find((y) => y.id === x)!.scene)) ?? PLACE.find((x) => l.includes(x.scene))?.id ?? usual;
}
export const whoIsAt = (g: Game, loc: string): NpcId[] => FRIENDS.filter((f) => canMeet(g, f, loc) && placeOf(g, f) === loc);
/** The friend who shares this week's activity, if one does. The planner's badges ask the same question, so they never promise anybody who is not there. The schedule alone never brings anybody: the activity has to be one of theirs. */
export function companion(g: Game, a: Activity, w: number): NpcId | undefined {
  const here = FRIENDS.filter((f) => npc(f).acts!.includes(a.id) && canMeet(g, f, a.id) && hash(`${g.id}/${g.m}/${w}/${f}/${a.id}`) % 100 < 60);
  return here.length ? here[hash(`${g.id}:${g.m}:${w}`) % here.length] : undefined;
}
export const encounterDay = (g: Game, w: number) => 1 + (hash(`${g.id}~${g.m}~${w}`) % 3);
const NEED = [40, 60, 80];
function can(g: Game, s: Scene | undefined): s is Scene {
  if (!s) return false; const last = g.seen[s.id];
  if (last !== undefined && (!s.cd || g.m - (last - 1) < s.cd)) return false;
  if (s.prev && !s.prev.split(',').every((p) => g.seen[p] !== undefined)) return false;
  if (s.who.some((x) => x in g.aff && !g.met.includes(x))) return false;
  return test(g, s.when, ctxOf(g));
}
const shared = (n: string, f: NpcId) => sceneById(`v3_${n}_${f}`);
const congrat = (g: Game, f: NpcId) => `cheer${g.contests.length}:${f}`;
/** Everything this friend could tell now, the most important first. */
export function waiting(g: Game, f: NpcId): Scene[] {
  if (!g.met.includes(f)) return [];
  // One story a month. In a one-year game a second step of the route may follow in the same month, or there would be no time to finish it.
  const told = (g.chats[f] ?? -1) >= g.m, way = [5, 4, 3, 2].map((n) => route(f, n)), twice = g.cfg.months === 12 && way.filter((s) => g.seen[s.id] === g.m + 1).length < 2;
  if (told) return twice ? way.filter((s) => can(g, s)) : [];
  const k = g.story[f], pal = g.aff[f] >= 25, end = g.contests[g.contests.length - 1], fresh = !!end && g.m - end.m <= 2 && g.seen[congrat(g, f)] === undefined;
  return [shared('D05', f), ...way, pal && fresh ? shared(end.rank <= 3 ? 'D03win' : 'D03try', f) : undefined, pal && g.contest ? shared('D03cheer', f) : undefined, shared('D04', f),
    k < 3 && g.aff[f] >= NEED[k] && (k < 2 || stageOf(g) > 0) ? sceneById(`ps_${f}${k + 1}`) : undefined, g.m + 1 >= g.cfg.months ? shared('D07', f) : undefined].filter((s): s is Scene => can(g, s));
}
/** The next thing this friend wants to talk about, if there is one. */
export function readyStory(g: Game, who?: NpcId): Scene | null { for (const f of who ? [who] : FRIENDS) { const l = waiting(g, f); if (l.length) return l[0]; } return null; }
/** What happens when the player and this friend are in the same place: a first meeting, a story, a few words, or nothing. */
export function encounter(g: Game, f: NpcId, h: Here): Scene | null {
  const bg = h.act ? act(h.act).scene : PLACE.find((p) => p.id === h.loc)?.scene;
  if (!g.met.includes(f)) { const s = route(f, 1); return g.seen[s.id] === undefined && canMeet(g, f, h.act ?? h.loc ?? '') ? s : null; }
  const s = waiting(g, f).find((x) => fits(x, bg)); if (s) return s;
  if ((g.chats[f] ?? -1) >= g.m) return null;
  return [shared('D01a', f), shared('D01b', f)].filter((x) => can(g, x)).sort((a, b) => (g.seen[a.id] ?? 0) - (g.seen[b.id] ?? 0))[0] ?? null;
}
/** To be called when a scene of this friend begins: some may come again, but never for the same reason. */
export function noted(g: Game, f: NpcId, s: Scene) { g.seen[s.id] = g.m + 1; g.chats[f] = g.m; if (s.id.startsWith('ps_')) g.story[f]++; if (/^v3_D03(win|try)/.test(s.id)) g.seen[congrat(g, f)] = g.m + 1; }
/** A friend who would like to spend this outing together. */
export const company = (g: Game, loc: string): Scene | null => { for (const f of whoIsAt(g, loc)) if (g.met.includes(f) && g.aff[f] >= 25) { const s = shared('D02', f); if (can(g, s)) return s; } return null; };
export const isHeld = (g: Game, f: string) => g.flags.includes('hold_' + f);
/** Talking about the relationship itself, always begun by the player. */
export const heartTalk = (g: Game, f: NpcId, yes: boolean): Scene | null => (yes ? (isHeld(g, f) && g.cfg.romance && !g.flags.includes('love') ? shared('D06yes', f) : null) : isHeld(g, f) || isLove(g, f) ? shared('D06', f) : null);
/** Which answers may be chosen. The others are not shown. */
export const offered = (g: Game, c: Choice) => !c.on || (c.on === 'romance' ? g.cfg.romance && !g.flags.includes('love') : g.flags.includes(c.on));
/** Stories of the grown-ups of the town: after a few visits, one a month. */
export function adultStory(g: Game, who: string): Scene | null { const n = g.exp['talk_' + who] ?? 0; if ((g.chats[who] ?? -1) >= g.m) return null; const s = [1, 2].map((i) => sceneById(`v3_AD_${who}${i}`)).find((x) => can(g, x)); return s && n >= (s.id.endsWith('1') ? 2 : 4) ? s : null; }
/** A line this friend has not said lately, matched to closeness, year and season. */
export function dailyLine(g: Game, who: string) {
  const tier = (FRIENDS as string[]).includes(who) ? tierOf(g.aff[who as NpcId]) : 9;
  const ok = LINES.map((l, i) => ({ l, i })).filter(({ l }) => l.who === who && l.tier <= tier && test(g, l.when, ctxOf(g)));
  const least = Math.min(...ok.map(({ i }) => g.seen['L' + i] ?? 0));
  const fresh = ok.filter(({ i }) => (g.seen['L' + i] ?? 0) === least), top = Math.max(...fresh.map(({ l }) => l.tier + (l.when ? 0.5 : 0)));
  const p = pickOne(g, fresh.filter(({ l }) => l.tier + (l.when ? 0.5 : 0) >= top - 1.5));
  g.seen['L' + p.i] = (g.seen['L' + p.i] ?? 0) + 1;
  return p.l;
}
export function talk(g: Game, who: NpcId): Delta | null { return add(g, who, BAL.aff.talk * prof(g).rel + Math.round(rand(g) * 2)); }
export function gift(g: Game, who: NpcId, id: string): { d: Delta | null; love: boolean } {
  g.items[id]--;
  const love = item(id).tag === who;
  return { d: add(g, who, (love ? BAL.aff.giftLove : BAL.aff.gift) * prof(g).rel), love };
}
export const PROMISE: Record<NpcId, string[]> = {
  siwoo: ['st_math', 'sf_make'], seoyeon: ['sf_read', 'st_korean'], doyun: ['st_science', 'sf_eco'],
  yuna: ['sf_debate', 'sf_volunteer'], junho: ['st_english', 'sf_sport'], harin: ['sf_cook', 'st_practical'],
};
