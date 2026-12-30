// What a week is worth for 0 to 5 right answers, and what advanced careers ask for.
import { describe, expect, it } from 'vitest';
import type { QAns, Subj } from '../../src/types/index.ts';
import { bank, CAREERS, SUBJ, act } from '../../src/systems/data.ts';
import { resolve } from '../../src/systems/ActivitySystem.ts';
import { CONFIG, newGame } from '../../src/systems/Game.ts';
import { advanced, decide, eligible, needs } from '../../src/systems/CareerSystem.ts';
import { DEFAULT_LOOK } from '../../src/art/look.ts';
/** These tests play year 5, the year every older version had. */
const BANK = bank(5);
const game = (months: 12 | 24 | 36) => { const g = newGame({ name: '봄이', look: DEFAULT_LOOK, bday: 5, wish: '' }, { ...CONFIG, months }, 1); g.energy = 80; g.stress = 10; g.money = 500; return g; };
/** One whole week with `ok` of five right, first-time questions. */
export const week = (months: 12 | 24 | 36, id: string, ok: number) => {
  const g = game(months), a = act(id), qs = BANK.filter((q) => a.subj.length === 0 || a.subj.includes(q.s)).slice(0, 5), ans = qs.map((q, i) => ({ id: q.id, ok: i < ok, w: i < ok ? 1 : 0 })) as unknown as QAns[];
  const sim = !!a.stats, r = resolve(g, 0, id, sim ? [] : ans, ans.map((x) => x.w), false, sim ? 'wwwww' : 'qqqqq', sim ? [0, 1, 2, 3, 4].map((i) => +(i < ok)) : [], { from: [80, 10], cost: 0 } as never); return Object.fromEntries(r.d.map((x) => Array.isArray(x) ? x : [(x as { k: string }).k, (x as { v: number }).v])) as Record<string, number>;
};
const total = (d: Record<string, number>, keys: string[]) => keys.reduce((t, k) => t + Math.max(0, d[k] ?? 0), 0), LIFE = ['body', 'focus', 'social2', 'create', 'duty'];
describe('a week is worth what was answered', () => {
  for (const m of [12, 24, 36] as const) it(`${m} months: more right answers, more growth`, () => {
    const row: string[] = [];
    for (const id of ['st_math', 'wk_cafe', 'sf_read']) for (let ok = 0; ok <= 5; ok++) {
      const d = week(m, id, ok); row.push(`${m} ${id} ${ok}: ${JSON.stringify(d)}`);
      if (ok) { const p = week(m, id, ok - 1); if (id === 'st_math') expect(d.math).toBeGreaterThan(p.math ?? 0); expect(total(d, [...LIFE, ...SUBJ])).toBeGreaterThan(total(p, [...LIFE, ...SUBJ])); if (id === 'wk_cafe') expect(d.money).toBeGreaterThan(p.money); }
      else { expect(total(d, SUBJ)).toBe(0); if (id === 'wk_cafe') expect(d.money).toBeGreaterThan(0); }
    }
    if (process.env.SHOW) console.log(row.join('\n'));
  });
});
describe('advanced careers', () => {
  const ready = (id: string, right: number) => { const g = game(36), c = CAREERS.find((x) => x.id === id)!; g.wish = id; for (const s of SUBJ) g.ac[s] = 900; for (const k of Object.keys(g.life)) g.life[k as 'body'] = 300; for (const [k] of c.acts) g.exp[k] = 99; if (c.feat) g.contests = Array.from({ length: 5 }, () => ({ m: 0, id: c.feat![0], rank: 4, score: 50 })); for (const s of SUBJ as Subj[]) BANK.filter((q) => q.s === s).slice(0, 20).forEach((q, i) => { g.hist[q.id] = { n: 1, ok: i < right ? 1 : 0, first: i < right, last: i < right, t: i }; }); return { g, c }; };
  it('need half of the answers right, however much was studied', () => { for (const c of CAREERS.filter(advanced)) { const lo = ready(c.id, 8), hi = ready(c.id, 10); expect(eligible(lo.g, lo.c), c.id).toBe(false); expect(decide(lo.g).id).not.toBe(c.id); expect(decide(hi.g).id).toBe(c.id); } });
  it('are the schooling-heavy ones only', () => { const a = CAREERS.filter(advanced).map((c) => c.id); for (const x of ['doctor', 'scientist', 'professor', 'teacher', 'lawyer', 'accountant']) expect(a).toContain(x); for (const x of ['nurse', 'baker', 'athlete', 'barista', 'writer', 'employee', 'none']) expect(a).not.toContain(x); for (const c of CAREERS) expect(needs(game(12), c).some((n) => n.part === 'know')).toBe(advanced(c)); });
});
