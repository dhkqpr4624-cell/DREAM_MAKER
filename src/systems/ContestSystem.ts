import type { Game, Rank, Subj } from '../types/index.ts';
import C from '../data/contests.json';
import { LIFE, NAME, SUBJ, npc } from './data.ts';
import { reals } from './YearSystem.ts';
import { monthOf } from './CalendarSystem.ts';
import { prof } from './ProgressSystem.ts';
import { rand } from '../utils/rng.ts';
export interface Contest { id: string; name: string; subj: Subj[]; stats: string[]; fee: number; energy: number; desc: string; icon: string; bg: string; months: number[]; color: string; rival: string[] }
export const CONTESTS = C.list as unknown as Contest[];
export const contest = (id: string) => CONTESTS.find((c) => c.id === id)!;
export const contestsIn = (g: Game) => CONTESTS.filter((c) => c.months.includes(monthOf(g.m)));
/** 0 to 1: how prepared the player is, from the abilities on the card. */
export function ability(g: Game, c: Contest) { const T = prof(g).contest; const ks = reals(g, c.stats); return ks.reduce((t, k) => t + Math.min(1, ((SUBJ as string[]).includes(k) ? (g.ac as Record<string, number>)[k] / T.ac : (g.life as Record<string, number>)[k] / T.life)), 0) / ks.length; }
/** The subjects this contest asks about in this year. */
export const contestSubj = (g: Game, c: Contest) => reals(g, c.subj) as Subj[];
export const READY = (a: number) => (a >= 0.75 ? '자신 있어요' : a >= 0.5 ? '해 볼 만해요' : '경험 삼아 도전');
/** Ability counts 65, answers 35. The rivals do not know how the player did. */
export function judge(g: Game, id: string, right: number) {
  const c = contest(id), a = ability(g, c), score = Math.round(a * C.weight.ability + right * C.weight.quiz), names = [...C.names];
  const known = c.rival.filter((r) => g.met.includes(r)), table: Rank[] = C.field.map((f, i) => { const who = i % 2 === 1 ? known.shift() : undefined, nm = names.splice(Math.floor(rand(g) * names.length), 1)[0]; return { n: who ? npc(who).name : nm, ...(who ? { id: who } : {}), s: Math.min(99, Math.round(f + (rand(g) * 2 - 1) * C.spread)) }; });
  table.push({ n: g.name, s: score, me: true }); table.sort((x, y) => y.s - x.s || (x.me ? -1 : 1));
  const rank = table.findIndex((r) => r.me) + 1, p = C.prizes.find((x) => rank <= x.rank)!;
  return { c, ability: a, score, table, rank, prize: p };
}
export const statNames = (g: Game, c: Contest) => reals(g, c.stats).map((k) => NAME[k]); void LIFE;
