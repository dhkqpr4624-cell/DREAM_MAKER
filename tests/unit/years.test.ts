import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Game, Question, Subj, Year } from '../../src/types/index.ts';
import { ACT, CAREERS, QMAP, SUBJ, UNITS, YEARS, act, bank, setTeacherBank } from '../../src/systems/data.ts';
import { CONFIG, VERSION, newGame, reduce, wrongIds } from '../../src/systems/Game.ts';
import { check, pick, pool } from '../../src/systems/QuizSystem.ts';
import { load, save, validQ } from '../../src/systems/SaveSystem.ts';
import { absent, core, offKey, real, subjOf, subjects, topicsOf, wants } from '../../src/systems/YearSystem.ts';
import { PLANS, play, rightFor } from '../../src/systems/bot.ts';
import { needs } from '../../src/systems/CareerSystem.ts';
import { available } from '../../src/systems/ScheduleSystem.ts';
import { DEFAULT_LOOK } from '../../src/art/look.ts';
import { csv, report } from '../../src/utils/export.ts';

const ALL: Year[] = [3, 4, 5, 6], start = (grade: Year, months: 12 | 24 | 36 = 24, seed = 3) => newGame({ name: '봄이', look: DEFAULT_LOOK, bday: 5, wish: '', grade }, { ...CONFIG, months }, seed);
/** Every question id a game is holding: the week, a quiz, what waits behind it. */
const asked = (g: Game) => { const out: string[] = []; for (const s of [g.step, ...g.next]) if (s && 'qs' in s && Array.isArray(s.qs)) out.push(...s.qs); return out; };
const files = ALL.flatMap((y) => readdirSync(new URL(`../../src/data/questions/g${y}/`, import.meta.url)).map((f) => ({ y, s: f.replace('.json', '') as Subj, l: JSON.parse(readFileSync(new URL(`../../src/data/questions/g${y}/${f}`, import.meta.url), 'utf8')) as Question[] })));
beforeEach(() => { const m = new Map<string, string>(); (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; setTeacherBank([]); });

describe('the question bank of every year', () => {
  it('has one file for each subject the year studies, and no other', () => { for (const y of ALL) expect(files.filter((f) => f.y === y).map((f) => f.s).sort()).toEqual([...subjects(y)].sort()); });
  it('has no practical arts before year 5', () => { for (const y of [3, 4] as Year[]) { expect(subjects(y)).not.toContain('practical'); expect(bank(y).some((q) => q.s === 'practical')).toBe(false); } for (const y of [5, 6] as Year[]) expect(bank(y).filter((q) => q.s === 'practical').length).toBeGreaterThanOrEqual(50); });
  it.each(files.map((f) => [`g${f.y}/${f.s}`, f] as const))('%s: year, subject, term, unit and every field are right', (_, { y, s, l }) => {
    for (const q of l) {
      expect(q.g, q.id).toBe(y); expect(q.s, q.id).toBe(s); expect(validQ(q), q.id).toBe(true); expect(UNITS[y][s][q.u], q.id).toBeTruthy(); expect(q.sem, q.id).toBe(+q.u[0]);
      expect(q.id.startsWith(`g${y}-`), q.id).toBe(y !== 5); expect(q.lc, q.id).toBeTruthy(); expect(q.ref?.[0], q.id).toBeTruthy(); if (y !== 5) expect([1, 2, 3, 4], q.id).toContain(q.d);
      expect(q.q.trim().length, q.id).toBeGreaterThan(5); expect(q.e.trim().length, q.id).toBeGreaterThan(4);
    }
  });
  it('repeats no id and no question', () => { const l = files.flatMap((f) => f.l); expect(new Set(l.map((q) => q.id)).size).toBe(l.length); for (const f of files) { const t = f.l.map((q) => q.q + (q.fig ?? '') + (q.t === 'order' ? [...q.c!].sort().join() : '')); expect(t.filter((x, i) => t.indexOf(x) !== i), `g${f.y}/${f.s}`).toEqual([]); } });
  it('gives each question one answer that the game accepts, and different choices', () => {
    for (const { l } of files) for (const q of l) {
      expect(check(q, rightFor(q)), q.id).toBe(true);
      if (q.t === 'choice') { expect(new Set(q.c).size, q.id).toBe(q.c!.length); expect(q.a.length, q.id).toBe(1); expect(q.c!.length, q.id).toBeGreaterThanOrEqual(3); }
      if (q.t === 'match') { expect(new Set(q.r).size, q.id).toBe(q.r!.length); expect([...q.a].sort(), q.id).toEqual(q.c!.map((_, i) => i)); }
      if (q.t === 'order') { expect(new Set(q.c).size, q.id).toBe(q.c!.length); expect([...q.a].sort(), q.id).toEqual(q.c!.map((_, i) => i)); }
    }
  });
  it('covers both terms and every unit, and is large enough beside year 5', () => { for (const y of ALL) for (const s of subjects(y)) { const l = bank(y).filter((q) => q.s === s); for (const [u, title] of Object.entries(UNITS[y][s])) if (title.endsWith('(보충)')) expect(l.some((q) => q.u === u), title).toBe(false); else expect(l.filter((q) => q.u === u).length, `${y} ${s} ${u}`).toBeGreaterThanOrEqual(2); expect(new Set(l.map((q) => q.sem)), `${y} ${s}`).toEqual(new Set([1, 2])); expect(l.length, `${y} ${s}`).toBeGreaterThanOrEqual(20); } });
  it('works out the sums again', () => {
    let n = 0; const val = (t: string) => { const m = t.trim().match(/^(?:(\d+)[과와] )?(\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +(m[1] ?? 0) + +m[2] / +(m[3] ?? 1) : NaN; };
    for (const y of ALL) for (const q of bank(y).filter((x) => x.s === 'math')) {
      const m = q.q.replace(/\s+/g, ' ').match(/^((?:\d+[과와] )?\d[\d./]*) ?([+\-−×÷]) ?((?:\d+[과와] )?\d[\d./]*) ?(?:의 (?:값|합|차|곱)(?:은|을|은 얼마인가요)|=|[을를] 계산|은 얼마)/); if (!m || /몫|나머지|어림|약|□|규칙|일 때/.test(q.q)) continue;
      const a = val(m[1]), b = val(m[3]), want = m[2] === '+' ? a + b : /[-−]/.test(m[2]) ? a - b : m[2] === '×' ? a * b : a / b, got = val(String(q.t === 'choice' ? q.c![+q.a[0]] : q.a[0]).replace(/,/g, '')); if (Number.isNaN(got) || Number.isNaN(want)) continue;
      expect(Math.abs(got - want), `${q.id} ${q.q} → ${got}`).toBeLessThan(1e-9); n++;
    } expect(n).toBeGreaterThan(30);
  });
  it('names real units for every activity', () => { for (const y of ALL) for (const a of ACT) for (const t of topicsOf({ grade: y }, a)) { const [s, u] = t.split(':') as [Subj, string]; expect(UNITS[y][s]?.[u], `${y} ${a.id} ${t}`).toBeTruthy(); } });
});

describe('only the chosen year is asked', () => {
  it.each(ALL)('year %i: every week, event, test, contest, review and story of whole games', (y) => {
    const seen = new Map<string, Set<string>>(), subs = new Set<string>();
    for (const months of [12, 24, 36] as const) for (const [i, [, plan]] of Object.entries(PLANS).entries()) {
      if (months === 36 && i % 3) continue;
      const r = play(plan, 0.7, 11 + i, { months, grade: y, social: true, love: true, onStep: (g) => { if (g.grade !== y) throw new Error('the year changed'); const s = g.step; for (const id of asked(g)) { const q = QMAP.get(id); if (!q || q.g !== y || q.old) throw new Error(`${id} in year ${y}`); subs.add(q.s); const k = s?.k === 'quiz' ? s.ctx : s?.k ?? 'later'; (seen.get(k) ?? seen.set(k, new Set()).get(k)!).add(id); } } });
      expect(r.g.done).toBeTruthy(); for (const q of Object.keys(r.g.hist ?? {})) expect(QMAP.get(q)?.g).toBe(y);
      expect(r.g.grade).toBe(y); if (y < 5) expect(r.g.acts.some((a) => a.a === 'st_practical')).toBe(false);
    }
    for (const k of ['act', 'exam', 'contest', 'review', 'scene']) expect(seen.get(k)?.size ?? 0, k).toBeGreaterThan(0);
    expect([...subs].sort()).toEqual([...subjects(y)].sort()); expect(subs.has('practical')).toBe(y >= 5);
  }, 120000);
  it('asks every subject of the year and nothing from an empty bank', () => { for (const y of ALL) { const g = start(y); for (const s of SUBJ) { const l = pick(g, s, 12); expect(l.length > 0, `${y} ${s}`).toBe(subjects(y).includes(s)); for (const id of l) expect([QMAP.get(id)!.g, QMAP.get(id)!.s]).toEqual([y, s]); } } });
  it('mixes units and does not repeat a question while new ones are left', () => { for (const y of ALL) for (const s of core(y)) { const g = start(y), l = pick(g, s, 40); expect(new Set(l).size).toBe(l.length); expect(new Set(l.map((id) => QMAP.get(id)!.u)).size, `${y} ${s}`).toBeGreaterThanOrEqual(5); } });
});

describe('practical arts before year 5', () => {
  it('is not offered, and activities ask related subjects', () => {
    for (const y of [3, 4] as Year[]) { const g = start(y); expect(available(g, 'study').some((a) => a.id === 'st_practical')).toBe(false); for (const a of ACT) if (!absent(g, a)) { for (const s of subjOf(g, a)) expect(subjects(y)).toContain(s); if (a.cat === 'self' && a.subj.length) expect(subjOf(g, a).length, a.id).toBeGreaterThan(0); } expect(real(g, 'practical')).toBe('science'); }
    expect(available(start(5), 'study').some((a) => a.id === 'st_practical')).toBe(true); expect(available(start(6), 'study').some((a) => a.id === 'st_practical')).toBe(true);
  });
  it('no career asks for it, and years 5 and 6 are as they were', () => {
    for (const c of CAREERS) { for (const y of [3, 4] as Year[]) { const g = start(y); expect('practical' in wants(g, c), c.id).toBe(false); for (const n of needs(g, c)) { expect(n.k, c.id).not.toBe('practical'); expect(n.label).not.toMatch(/실과|여섯/); } } for (const y of [5, 6] as Year[]) expect(wants(start(y), c)).toEqual(c.ac); }
  });
});

describe('the year is part of the save', () => {
  it.each(ALL)('year %i comes back after a reload, at any point and in every in-game year', (y) => {
    let n = 0; play(PLANS['학업 중심'], 0.8, 5, { months: 36, grade: y, onStep: (g) => { if (n++ % 97) return; save(2, g); const r = load(2).g!; if (r.grade !== y || r.v !== VERSION || JSON.stringify(asked(r)) !== JSON.stringify(asked(g))) throw new Error(`month ${g.m}`); } }); expect(n).toBeGreaterThan(500);
  }, 60000);
  const old = JSON.parse(gunzipSync(readFileSync(new URL('../fixtures/v7saves.json.gz', import.meta.url))).toString()) as Record<string, Game>;
  it.each(Object.keys(old))('a 2.3 save (%s) becomes year 5 and loses nothing', (k) => {
    const o = old[k]; expect('grade' in o).toBe(false); localStorage.setItem('dreammaker.save1', JSON.stringify(o)); const g = load(1).g!; expect([g.v, g.grade]).toEqual([VERSION, 5]);
    for (const x of Object.keys(o) as (keyof Game)[]) if (x !== 'v' && x !== 'check') expect(JSON.stringify(g[x]) === JSON.stringify(o[x]), x).toBe(true);
    expect(asked(g).every((id) => QMAP.get(id)?.g === 5)).toBe(true);
  });
  it('a wrong or missing year is read as year 5, and a question of another year never stays in the queue', () => {
    for (const bad of [undefined, null, 7, '4', 0]) { const g = start(5) as unknown as Record<string, unknown>; g.grade = bad; localStorage.setItem('dreammaker.save1', JSON.stringify(g)); expect(load(1).g!.grade).toBe(5); }
    let g = start(4); while (g.step?.k !== 'act') { if (!g.step) { while (g.news.length) g = reduce(g, { t: 'news' }); for (let i = 0; i < 4; i++) g = reduce(g, { t: 'slot', i, id: 'st_math' }); g = reduce(g, { t: 'plan', slots: ['st_math', 'st_math', 'st_math', 'st_math'] }); g = reduce(g, { t: 'start' }); } else g = reduce(g, { t: 'next' }); }
    const x = structuredClone(g); (x.step as { qs: string[] }).qs[1] = bank(6)[0].id; localStorage.setItem('dreammaker.save1', JSON.stringify(x)); expect(asked(load(1).g!).every((id) => QMAP.get(id)!.g === 4)).toBe(true);
  });
  it('the record and its files name the year and its subjects', () => { const r = play(PLANS['학업 중심'], 0.6, 2, { months: 12, grade: 3 }).g; expect(JSON.stringify(report(r))).toMatch(/학년[^가-힣]{1,6}3/); expect(csv(r)).not.toContain('"실과"'); expect(wrongIds(r).every((id) => QMAP.get(id)!.g === 3)).toBe(true); });
});

describe('teacher questions and settings', () => {
  const q = (id: string, more: object) => ({ id, s: 'math', u: '1-1', t: 'number', q: '1 더하기 1은 얼마인가요?', a: [2], e: '하나와 하나를 더하면 둘이에요.', src: 'teacher', ...more }) as unknown as Question;
  it('are asked only in their own year', () => { setTeacherBank([q('T3', { g: 3 }), q('T6', { g: 6 })]); expect(bank(3).some((x) => x.id === 'T3')).toBe(true); for (const y of [4, 5, 6] as Year[]) expect(bank(y).some((x) => x.id === 'T3')).toBe(false); expect(bank(6).some((x) => x.id === 'T6')).toBe(true); });
  it('may not bring practical arts to years 3 and 4, or name an unknown year', () => { expect(validQ(q('a', { g: 3, s: 'practical' }))).toBe(false); expect(validQ(q('a', { g: 5, s: 'practical' }))).toBe(true); expect(validQ(q('a', { g: 2 }))).toBe(false); expect(validQ(q('a', { g: 4 }))).toBe(true); });
  it('switch a unit off for one year only', () => { const off = [offKey(4, 'math', '1-1')]; const a = { ...start(4), cfg: { ...CONFIG, off } }, b = { ...start(5), cfg: { ...CONFIG, off } }; expect(pool(a, 'math').some((x) => x.u === '1-1')).toBe(false); expect(pool(b, 'math').some((x) => x.u === '1-1')).toBe(true); });
  it('years are listed in order', () => { expect(YEARS.map((y) => y.grade)).toEqual(ALL); expect(act('st_free').id).toBe('st_free'); });
});
