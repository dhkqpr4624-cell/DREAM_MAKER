import type { Game, Grade, Question, Subj } from '../types/index.ts';
import { BAL, QMAP, bank } from './data.ts';
import { offKey, subjects } from './YearSystem.ts';
import { rand } from '../utils/rng.ts';
const norm = (s: unknown) => String(s ?? '').toLowerCase().replace(/[\s.,!?'"’~]/g, '');
const num = (s: unknown) => {
  const t = String(s ?? '').replace(/[,\s]/g, '').replace(/[^\d./+-].*$/, '');
  const f = t.match(/^(\d+)\/(\d+)$/);
  return f ? +f[1] / +f[2] : t === '' ? NaN : +t;
};
export function check(q: Question, v: unknown): boolean {
  if (q.t === 'choice') return v === q.a[0];
  if (q.t === 'number') return Math.abs(num(v) - num(q.a[0])) < 1e-9;
  if (q.t === 'short') return q.a.some((a) => norm(a) === norm(v));
  return Array.isArray(v) && v.length === q.a.length && q.a.every((a, i) => a === v[i]);
}
/** The right answer in words, for the explanation panel and the notebook. */
export const answerText = (q: Question): string =>
  q.t === 'choice' ? q.c![q.a[0] as number] : q.t === 'order' ? q.a.map((i) => q.c![i as number]).join(' → ')
    : q.t === 'match' ? q.c!.map((l, i) => `${l} – ${q.r![q.a[i] as number]}`).join(', ') : String(q.a[0]);
export const responseText = (q: Question, v: unknown): string =>
  // A question may have been rewritten since it was answered, so an answer of another shape is only said to be an old one.
  v == null || v === '' ? '(답 없음)' : q.t === 'choice' ? (typeof v === 'number' ? q.c![v] : undefined) ?? '(예전 문제의 답)' : (q.t === 'order' || q.t === 'match') && !Array.isArray(v) ? '(예전 문제의 답)' : q.t === 'order' ? (v as number[]).map((i) => q.c![i] ?? '?').join(' → ')
    : q.t === 'match' ? q.c!.map((l, i) => `${l} – ${q.r![(v as number[])[i]] ?? '?'}`).join(', ') : String(v);

/** What may be asked in this game: this year's questions of one subject, within the teacher's settings. */
export function pool(g: Pick<Game, 'cfg' | 'grade'>, s: Subj): Question[] {
  const all = bank(g.grade).filter((q) => q.s === s);
  const inScope = all.filter((q) => (g.cfg.sem === 'all' || q.u.startsWith(g.cfg.sem)) && !g.cfg.off.includes(offKey(g.grade, s, q.u)) && (!g.cfg.teacherOnly || q.src === 'teacher'));
  return inScope.length ? inScope : all;
}
/** Unseen first (teacher questions ahead, least-practised units ahead), then ones last answered wrong, then the oldest. */
export function pick(g: Game, s: Subj, n: number, avoid: string[] = [], only?: (q: Question) => boolean): string[] {
  const list = only ? pool(g, s).filter(only) : pool(g, s), unit: Record<string, number> = {}, used = new Set(avoid), out: string[] = [];
  for (const q of list) if (g.hist[q.id]) unit[q.u] = (unit[q.u] ?? 0) + 1;
  while (out.length < n) {
    let best: Question | null = null, score = Infinity;
    for (const q of list) {
      if (used.has(q.id)) continue;
      const h = g.hist[q.id];
      const v = (h ? (h.last ? 2000 + h.t / 10 : 1000 + h.t / 100) : (unit[q.u] ?? 0) * 10 - (q.src === 'teacher' ? 500 : 0)) + rand(g) * 6;
      if (v < score) { score = v; best = q; }
    }
    if (!best) break;
    used.add(best.id); unit[best.u] = (unit[best.u] ?? 0) + 1; out.push(best.id);
  }
  return out;
}
export const distinct = (g: Game, s: Subj) => Object.keys(g.hist).filter((id) => QMAP.get(id)?.s === s).length;
export const weakest = (g: Game, n: number): Subj[] => { const l = subjects(g.grade); return [...l].sort((a, b) => distinct(g, a) - distinct(g, b) || l.indexOf(a) - l.indexOf(b)).slice(0, n); };
/** Records one answer. Returns what it is worth: full the first time it is right, less each time after. */
export function record(g: Game, id: string, ok: boolean, v: unknown): number {
  const h = g.hist[id], rep = BAL.repeatValue, worth = ok ? rep[Math.min(h?.ok ?? 0, rep.length - 1)] : 0;
  const t = Object.values(g.hist).reduce((a, b) => a + b.n, 0) + 1;
  g.hist[id] = { n: (h?.n ?? 0) + 1, ok: (h?.ok ?? 0) + (ok ? 1 : 0), first: h ? h.first : ok, last: ok, t, ...(ok ? (h?.v !== undefined ? { v: h.v } : {}) : { v }) };
  return worth;
}
export const gradeOf = (ok: number, n: number): Grade => { const p = n ? ok / n : 0; return p >= 1 ? 'great' : p >= 0.5 ? 'good' : p > 0 ? 'poor' : 'fail'; };
export const GRADE = { great: '대성공', good: '성공', poor: '미흡', fail: '실패' };
export function subjectStats(g: Game, s: Subj) {
  let n = 0, ok = 0, first = 0, d = 0;
  for (const [id, h] of Object.entries(g.hist)) if (QMAP.get(id)?.s === s) { d++; n += h.n; ok += h.ok; if (h.first) first++; }
  return { distinct: d, tries: n, ok, acc: n ? ok / n : 0, first: d ? first / d : 0 };
}
export const reviewDone = (g: Game) => subjects(g.grade).filter((s) => distinct(g, s) >= g.cfg.target);
