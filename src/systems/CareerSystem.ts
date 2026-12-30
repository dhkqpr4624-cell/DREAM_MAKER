import type { Career, Game, Life, Subj } from '../types/index.ts';
import { ACT, BAL, CAREERS, NAME, QMAP, act } from './data.ts';
import { COUNT, core, subjects, wants } from './YearSystem.ts';
import { prof } from './ProgressSystem.ts';
import { contest } from './ContestSystem.ts';
/** One thing a job asks for. `base` is the value every game begins with, so that progress starts at nothing. */
export interface Need { k: string; label: string; have: number; need: number; base: number; part: 'ac' | 'life' | 'act' | 'feat' | 'know'; wide?: boolean }
const EXP: Record<string, string> = { study: '모든 공부', work: '아르바이트', self: '자기계발 활동', contest: '대회 참가' };
export const expName = (k: string) => EXP[k] ?? ACT.find((a) => a.tags[a.tags.length - 1] === k)?.name ?? k;
/** Jobs that rest on a lot of schooling (the subjects they ask for add up to this much). They also ask for half the answers to be right. */
export const advanced = (c: Career) => (c.ac.all ?? 0) * 6 + Object.entries(c.ac).reduce((a, [k, v]) => a + (k === 'all' ? 0 : v!), 0) >= BAL.advanced.total;
/** Share (0-100) of every answer given in these subjects that was right: the same figure the study record shows. */
export function understood(g: Game, subs: Subj[]): number {
  let n = 0, ok = 0; for (const [id, h] of Object.entries(g.hist)) { const q = QMAP.get(id); if (q && subs.includes(q.s)) { n += h.n; ok += h.ok; } }
  return n ? Math.round((ok / n) * 100) : 0;
}
/** Weeks of experience that this game asks for. A save from before version 7 had no such rule, so only the time it had left is counted. */
export const weeks = (g: Game, n: number) => Math.max(1, Math.round(n * prof(g).career.exp * (g.from7 === undefined ? 1 : Math.max(0.15, 1 - g.from7 / g.cfg.months))));
export function needs(g: Game, c: Career): Need[] {
  const f = prof(g).career, out: Need[] = [], A = BAL.start.ac, L = BAL.start.life, r = (v: number) => Math.round(v * f.ac), rl = (v: number) => Math.round(L + (v - L) * f.life), ac = (k: Subj, need: number, label = NAME[k], wide = false) => out.push({ k, label, have: g.ac[k], need: r(need), base: A, part: 'ac', ...(wide ? { wide } : {}) });
  const asks = wants(g, c), CORE = core(g.grade);
  for (const [k, v] of Object.entries(asks)) {
    if (k === 'all') { const low = [...CORE].sort((a, b) => g.ac[a] - g.ac[b])[0]; ac(low, v!, `${COUNT[CORE.length]} 과목 모두 (가장 낮은 ${NAME[low]})`, true); }
    else if (k === 'best') { const top = [...subjects(g.grade)].sort((a, b) => g.ac[b] - g.ac[a])[0]; ac(top, v!, `주력 교과 (${NAME[top]})`); }
    else ac(k as Subj, v!);
  }
  if (advanced(c)) out.push({ k: 'journal', label: '필요한 과목의 정답률', have: understood(g, asks.all ? CORE : (Object.keys(asks) as Subj[])), need: BAL.advanced.right, base: 0, part: 'know' });
  for (const [k, v] of Object.entries(c.life)) out.push({ k, label: NAME[k], have: g.life[k as Life], need: rl(v!), base: L, part: 'life' });
  for (const [k, v] of c.acts) out.push({ k, label: expName(k), have: g.exp[k] ?? 0, need: weeks(g, v), base: 0, part: 'act' });
  if (c.feat) out.push({ k: 'contest_' + c.feat[0], label: `${contest(c.feat[0]).name} 참가`, have: g.contests.filter((x) => x.id === c.feat![0]).length, need: weeks(g, c.feat[1]), base: 0, part: 'feat' });
  return out;
}
export const met = (n: Need) => n.have >= n.need;
export const eligible = (g: Game, c: Career) => c.id !== 'none' && needs(g, c).every(met);
/** 0 to 1, for bars only: how far each requirement has come from where everybody begins. */
export const part = (n: Need) => Math.max(0, Math.min(1, (n.have - n.base) / Math.max(1, n.need - n.base)));
/** The four stages of preparation. The last one is reached only when nothing is missing. */
export const STAGES = ['진로 탐색', '기초 준비', '심화 준비', '준비 완료'];
export function stage(g: Game, c: Career): number { const n = needs(g, c); if (n.every(met)) return 3; const p = n.reduce((a, x) => a + part(x), 0) / n.length; return p >= 0.72 ? 2 : p >= 0.35 ? 1 : 0; }
/** Full marks for reaching what is asked; beyond that it keeps rising, ever more slowly, so that two well-prepared paths never look the same. */
const grow = (r: number) => (r <= 1 ? Math.max(0, r) : 1 + 0.55 * Math.log(r));
const mean = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const field = (k: string) => k.startsWith('work') || k === 'self_volunteer';
/** How the five parts are weighed for each kind of job: development, self-development, work and service, achievements, steadiness. */
export const WEIGHT: Record<Career['type'], number[]> = { study: [0.45, 0.22, 0.13, 0.1, 0.1], craft: [0.32, 0.25, 0.23, 0.1, 0.1], art: [0.32, 0.33, 0.1, 0.15, 0.1], body: [0.32, 0.33, 0.13, 0.12, 0.1], people: [0.4, 0.25, 0.15, 0.1, 0.1] };
export const PARTS = ['학력과 생활 능력', '자기계발 경험', '일과 봉사 경험', '대회와 성과', '꾸준함과 집중'];
/** The suitability score of this game, in five parts. It compares paths inside the game and says nothing about anybody's real aptitude. */
export function score(g: Game, c: Career): { total: number; parts: number[] } {
  const n = needs(g, c), f = prof(g).career, wide = (k: string) => k === 'work' || k === 'self' || k === 'study', rel = (x: Need) => grow((x.have - x.base) / Math.max(1, x.need - x.base, x.part === 'ac' ? BAL.suit.ac * f.ac : x.part === 'life' ? BAL.suit.life * f.life : wide(x.k) ? BAL.suit.wide * f.exp : BAL.suit.weeks * f.exp)), dev = n.filter((x) => x.part === 'ac' || x.part === 'life'), own = c.acts.filter(([k]) => !field(k)), out = c.acts.filter(([k]) => field(k)), of = (l: [string, number][]) => mean(l.map(([k]) => rel(n.find((x) => x.k === k && x.part === 'act')!)));
  const tags = new Set(c.acts.map(([k]) => k)), asks = wants(g, c), subj = new Set(Object.keys(asks).map((k) => 'study_' + k)), hits = g.acts.filter((a) => act(a.a)?.tags.some((t) => !wide(t) && (tags.has(t) || subj.has(t)))), loose = tags.has('work') || tags.has('self') ? g.acts.filter((a) => !hits.includes(a) && act(a.a)?.tags.some((t) => tags.has(t))) : [], busy = g.acts.filter((a) => act(a.a)?.cat !== 'rest').length;
  const near = g.contests.filter((x) => x.id === c.feat?.[0] || contest(x.id)?.stats.some((k) => k in asks || k in c.life)), feat = near.reduce((t, x) => t + (x.rank === 1 ? 1.6 : x.rank <= 3 ? 1.3 : 0.7) * (x.id === c.feat?.[0] ? 1.4 : 1), 0) / Math.max(1, g.cfg.months / 12);
  const months = new Set(hits.map((a) => a.m)).size / Math.max(1, g.m + (g.w > 0 || g.done ? 1 : 0)), steady = 0.6 * grow(((hits.length + loose.length * 0.4) / Math.max(1, busy)) / 0.5) + 0.4 * Math.min(1, months);
  const raw = [mean(dev.map(rel)), of(own), of(out.length ? out : own), grow(feat), busy ? steady : 0], w = WEIGHT[c.type], parts = raw.map((v, i) => v * w[i] * 100);
  return { total: Math.round(parts.reduce((a, b) => a + b, 0) * 10) / 10, parts };
}
const order = (g: Game, l: Career[]) => l.map((c) => ({ c, s: score(g, c).total })).sort((a, b) => b.s - a.s || CAREERS.indexOf(a.c) - CAREERS.indexOf(b.c)).map((x) => x.c);
export const ranked = (g: Game) => order(g, CAREERS.filter((c) => c.id !== 'none'));
/** What can be chosen at the end: every career that is fully prepared, the most suitable first. */
export const choices = (g: Game) => order(g, CAREERS.filter((c) => eligible(g, c)));
/** The closest ones that are not ready yet, to explain what is missing. */
export const almost = (g: Game) => CAREERS.filter((c) => c.id !== 'none' && !eligible(g, c)).map((c) => ({ c, p: mean(needs(g, c).map(part)) + (c.id === g.wish ? 1 : 0) })).sort((a, b) => b.p - a.p).map((x) => x.c);
/** The dream if it is ready, otherwise the most suitable. Used where nobody can be asked. */
export function decide(g: Game): Career { const l = choices(g); return l.find((c) => c.id === g.wish) ?? l[0] ?? CAREERS.find((c) => c.id === 'none')!; }
/** Which direction a game leaned towards, for whoever is still looking: the ending text follows it. */
export function leaning(g: Game): Career['type'] | 'rest' { const busy = g.acts.filter((a) => act(a.a)?.cat !== 'rest').length; return busy < g.acts.length * 0.25 ? 'rest' : ranked(g)[0].type; }
/** Activities that raise what is still missing. */
export const HINT: Record<string, string> = {
  korean: '국어 공부', math: '수학 공부', social: '사회 공부', science: '과학 공부', english: '영어 공부', practical: '실과 공부', music: '음악 공부', art: '미술 공부',
  body: '운동', focus: '독서나 도서관 활동', social2: '토론이나 국제 교류', create: '그림 연습이나 메이커 제작', journal: '문제를 차근차근 맞히기', duty: '봉사나 보호소 활동', conf: '토론, 대회 참가',
};
export const missing = (n: Need) => (n.part === 'act' ? `${n.label} ${Math.ceil(n.need - n.have)}주` : n.part === 'feat' ? `${n.label} ${n.need - n.have}번` : n.part === 'know' ? `${n.label} ${n.need - n.have}%p` : `${n.label} ${Math.ceil(n.need - n.have)}`);
export const advice = (g: Game, c: Career) => needs(g, c).filter((n) => !met(n)).sort((a, b) => part(a) - part(b)).map((n) => (n.part === 'act' ? n.label : n.part === 'feat' ? n.label : HINT[n.k]));
