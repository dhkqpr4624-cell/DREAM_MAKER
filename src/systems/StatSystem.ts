import type { Delta, Game, Life, NpcId, Subj } from '../types/index.ts';
import { BAL, FRIENDS, LIFE, SUBJ } from './data.ts';
import { levelE, levelS } from './ConditionSystem.ts';
import { prof } from './ProgressSystem.ts';
import { real } from './YearSystem.ts';
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** The one place a stat changes. Returns the change that really happened, so results never show an amount the cap swallowed. */
export function add(g: Game, k: string, v: number): Delta | null {
  v = Math.round(v); k = real(g, k);
  if (!v) return null;
  let before = 0, after = 0;
  if ((SUBJ as string[]).includes(k)) {
    // Knowledge that was earned is never taken away.
    before = g.ac[k as Subj]; after = g.ac[k as Subj] = clamp(before + Math.max(0, v), 0, BAL.cap.ac);
  } else if ((LIFE as string[]).includes(k)) {
    before = g.life[k as Life]; after = g.life[k as Life] = clamp(before + v, 0, BAL.cap.life);
  } else if (k === 'energy' || k === 'stress') { before = g[k]; after = g[k] = clamp(before + v, 0, 100); }
  else if (k === 'money') { before = g.money; after = g.money = Math.max(0, before + v); }
  else if ((FRIENDS as string[]).includes(k)) { before = g.aff[k as NpcId]; after = g.aff[k as NpcId] = clamp(before + v, 0, 100); }
  else if (k === 'rival') { before = g.rival; after = g.rival = clamp(before + v, 0, 100); }
  else if (k === 'fair') { before = g.fair; after = g.fair = clamp(before + v, 0, 100); }
  return after === before ? null : { k, v: after - before };
}
/** Effects are written as text in the data files: "siwoo+6 conf+3 money-20 flag:helped item:milk memory". */
export function applyFx(g: Game, fx: string): Delta[] {
  const out: Delta[] = [];
  for (const tok of fx.split(/[\s,]+/).filter(Boolean)) {
    const m = tok.match(/^([a-z0-9]+)([+-]\d+)$/);
    if (m) { const k = m[1] === 'soc' ? 'social2' : m[1]; let v = +m[2]; if ((FRIENDS as string[]).includes(k) && v > 0) v *= prof(g).rel; const d = add(g, k, v); if (d) out.push(d); }
    else if (tok.startsWith('flag:')) { if (!g.flags.includes(tok.slice(5))) g.flags.push(tok.slice(5)); }
    else if (tok.startsWith('unflag:')) { const f = tok.slice(7); if (g.flags.includes(f) && f.startsWith('love_')) g.flags = g.flags.filter((x) => x !== 'love'); g.flags = g.flags.filter((x) => x !== f); }
    else if (tok.startsWith('met:')) { if (!g.met.includes(tok.slice(4))) g.met.push(tok.slice(4)); }
    else if (tok.startsWith('item:')) g.items[tok.slice(5)] = (g.items[tok.slice(5)] ?? 0) + 1;
    else if (tok.startsWith('exp:')) g.exp[tok.slice(4)] = (g.exp[tok.slice(4)] ?? 0) + 1;
  }
  return out;
}
export const conditionMul = (g: Game) => {
  const t = BAL.tired, s = BAL.stressed;
  return Math.min(g.energy < t.energyLow ? t.mulLow : g.energy < t.energy ? t.mul : 1, g.stress >= s.stressHigh ? s.mulHigh : g.stress >= s.stress ? s.mul : 1);
};
export const energyText = (e: number) => levelE(e).name;
export const stressText = (e: number) => levelS(e).name;
/** Conditions in data files: "math>=100 y>=2 flag:x siwoo>=40 season=fall loc=park". All must hold. */
export function test(g: Game, when: string | undefined, ctx: Record<string, string | number> = {}): boolean {
  if (!when) return true;
  return when.split(/\s+/).filter(Boolean).every((c) => {
    if (c.startsWith('flag:')) return g.flags.includes(c.slice(5));
    if (c.startsWith('!flag:')) return !g.flags.includes(c.slice(6));
    const m = c.match(/^([a-z0-9_]+)(>=|<=|=|>|<)(.+)$/i);
    if (!m) return false;
    const [, k0, op, raw] = m, k = k0 === 'soc' ? 'social2' : real(g, k0);
    const v: string | number = ctx[k] ?? (g.ac as Record<string, number>)[k] ?? (g.life as Record<string, number>)[k] ?? (g.aff as Record<string, number>)[k]
      ?? ({ friends: g.met.length, energy: g.energy, stress: g.stress, money: g.money, rival: g.rival, fair: g.fair } as Record<string, number>)[k] ?? g.exp[k] ?? 0;
    if (op === '=') return raw.split('|').includes(String(v));
    const n = +raw, x = +v;
    return op === '>=' ? x >= n : op === '<=' ? x <= n : op === '>' ? x > n : x < n;
  });
}
