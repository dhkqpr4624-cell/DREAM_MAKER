import type { Activity, Career, Game } from '../types/index.ts';
import D from '../data/durations.json';
import { ACT, BAL, LIFE, SUBJ } from './data.ts';
import { absent, real } from './YearSystem.ts';
export interface Profile { name: string; years: string; weeks: number; desc: string; questions: number; /** How long a person usually needs, worked out by scripts/playtime.mjs. */ time: string; best?: boolean; ac: number; life: number; rel: number; unlock: number; career: { ac: number; life: number; exp: number }; contest: { ac: number; life: number }; art: string }
/** Everything that depends on the chosen length lives in durations.json. Prices, wages, energy and stress never do. */
export const PROFILES = { 12: D[12], 24: D[24], 36: D[36] } as Record<number, Profile>;
export const prof = (g: Pick<Game, 'cfg'>) => PROFILES[g.cfg.months];
const low = (k: string) => ((SUBJ as string[]).includes(k) ? BAL.start.ac : BAL.start.life);
/** "math>=100" as it applies to this game length: the part above the starting value is scaled. */
export function threshold(g: Game, k: string, v: number) { const kk = k === 'soc' ? 'social2' : k; if (!(SUBJ as string[]).includes(kk) && !(LIFE as string[]).includes(kk)) return v; const b = low(kk); return Math.round(b + (v - b) * prof(g).unlock); }
export const have = (g: Game, k: string): number => k === 'friends' ? g.met.length : (g.ac as Record<string, number>)[real(g, k)] ?? (g.life as Record<string, number>)[k === 'soc' ? 'social2' : k] ?? (g.aff as Record<string, number>)[k] ?? g.exp[k] ?? 0;
export const meets = (g: Game, a: Activity) => !absent(g, a) && (!a.unlock || a.unlock.some((line) => line.split(' ').every((c) => { const [k, v] = c.split('>='); return have(g, k) >= threshold(g, k, +v); })));
/** Opens whatever has become possible, and queues one notice for each. */
export function refresh(g: Game, quiet = false) { for (const a of ACT) if (!g.open.includes(a.id) && meets(g, a)) { g.open.push(a.id); if (!quiet && a.unlock) g.news.push(a.id); } }
export type { Career };
