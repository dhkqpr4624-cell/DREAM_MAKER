import type { Game, Here, Scene, Step } from '../types/index.ts';
import { BAL, SCENES, act } from './data.ts';
import { test } from './StatSystem.ts';
import { ctxOf } from './RelationshipSystem.ts';
import { pickOne, rand } from '../utils/rng.ts';
export const toStep = (s: Scene, here?: Here): Step => ({ k: 'scene', id: s.id, todo: structuredClone(s.s), bg: s.bg, fx: [], ...(here ? { here } : {}) });
export function canRun(g: Game, s: Scene, ctx: Record<string, string | number> = {}): boolean {
  const last = g.seen[s.id];
  if (last !== undefined && (!s.cd || g.m - (last - 1) < s.cd)) return false;
  if (s.prev && !s.prev.split(',').every((p) => g.seen[p] !== undefined)) return false;
  if (s.not && s.not.split(',').some((p) => g.seen[p] !== undefined)) return false;
  if (s.who.some((w) => w in g.aff && !g.met.includes(w))) return false;
  return test(g, s.when, ctxOf(g, ctx));
}
/** School-life beats wait for their share of the chosen length ("p=40" is 40 percent), one a month. None is skipped. */
export const beat = (g: Game): Scene | null => SCENES.find((s) => s.kind === 'main' && g.seen[s.id] === undefined && ((g.m + 1) / g.cfg.months) * 100 >= +(s.when?.match(/p=(\d+)/)?.[1] ?? 999)) ?? null;
export const seasonal = (g: Game): Scene | null => SCENES.find((s) => s.kind === 'season' && canRun(g, s)) ?? null;
/** An unexpected event. During a week or an outing only something that belongs to that very place can happen. */
export function random(g: Game, where: 'month' | 'week' | 'out', ctx: { act?: string; scene?: string } = {}): Scene | null {
  const p = where === 'month' ? BAL.eventChance : where === 'week' ? 0.2 : 0.35, bg = ctx.act ? act(ctx.act).scene : ctx.scene;
  if (rand(g) > p) return null;
  const list = SCENES.filter((s) => s.kind === 'random' && (!bg || s.bg === bg) && canRun(g, s));
  return list.length ? pickOne(g, list.flatMap((s) => (s.when ? [s, s] : [s]))) : null;
}
