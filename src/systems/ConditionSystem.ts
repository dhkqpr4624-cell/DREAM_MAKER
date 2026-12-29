import type { Activity, Game } from '../types/index.ts';
import C from '../data/condition.json';
import W from '../data/wardrobe.json';
import { type Season, seasonOf } from './CalendarSystem.ts';
export type Level = 'ok' | 'care' | 'risk' | 'limit';
export const LEVELS = C.levels as { id: Level; name: string; energy: number; stress: number }[];
const rank = (e: number, s: number, i: number) => e >= LEVELS[i].energy && s <= LEVELS[i].stress;
/** Normal, caution, danger, limit. The worse of energy and stress decides. */
export const levelOf = (e: number, s: number) => LEVELS.find((_, i) => i === 3 || rank(e, s, i))!;
export const levelE = (e: number) => levelOf(e, 0); export const levelS = (s: number) => levelOf(100, s);
export interface Cloth { warm: number; air: number; seasons: Season[]; price: number; home?: boolean }
export const CLOTH = W.data as unknown as Record<string, Cloth>;
/** 0 fits, 1 a little off, 2 clearly wrong for the season. */
export function wearing(fit: string, se: Season): { lv: 0 | 1 | 2; kind: 'hot' | 'cold' } {
  const w = CLOTH[fit]?.warm ?? 2, S = C.season;
  if (se === 'summer') return { lv: w >= S.summer.hot ? 2 : w >= S.summer.warm ? 1 : 0, kind: 'hot' };
  if (se === 'winter') return { lv: w <= S.winter.cold ? 2 : w <= S.winter.cool ? 1 : 0, kind: 'cold' };
  return { lv: w >= S.other.hot ? 1 : 0, kind: 'hot' };
}
/** What unsuitable clothes add to one week. Half of it indoors, nothing at home. */
export function clothCost(g: Game, a: Activity, fit = g.look.outfit): { lv: number; kind: 'hot' | 'cold'; energy: number; stress: number } {
  const w = wearing(fit, seasonOf(g.m)), p = w.lv && a.id !== 'rs_home' ? (C.penalty as Record<string, { energy: number; stress: number }>)[w.lv] : { energy: 0, stress: 0 }, k = a.out ? 1 : C.indoor;
  return { lv: a.id === 'rs_home' ? 0 : w.lv, kind: w.kind, energy: Math.round(p.energy * k), stress: Math.round(p.stress * k) };
}
export const REST_DAY = C.restDay;
