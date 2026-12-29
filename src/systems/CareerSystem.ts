import type { Career, Game, Life, Subj } from '../types/index.ts';
import { BAL, CAREERS, LIFE, NAME, QMAP, SUBJ } from './data.ts';
import { prof } from './ProgressSystem.ts';
export interface Need { k: string; label: string; have: number; need: number; part: 'ac' | 'life' | 'exp' | 'know'; bonus?: number; wide?: boolean }
const scale = (g: Game) => prof(g).career;
const EXP: Record<string, string> = {
  study_korean: '국어 공부', study_math: '수학 공부', study_social: '사회 공부', study_science: '과학 공부', study_english: '영어 공부', study_practical: '실과 공부', study: '공부 활동',
  work: '아르바이트', work_cafe: '카페 활동', work_library: '도서관 활동', work_flower: '꽃집 활동', work_mart: '마트 활동', work_bakery: '베이커리 활동', work_shelter: '보호소 활동', work_museum: '박물관 활동', work_digital: '디지털 공방 활동',
  self_sport: '운동', self_read: '독서', self_art: '미술', self_music: '음악', self_volunteer: '봉사', self_debate: '토론', self_coding: '코딩', self_cook: '요리', self_eco: '환경 탐구', self_make: '메이커 제작', self_exchange: '국제 교류',
};
/** Jobs that rest on a lot of schooling (the subjects they ask for add up to this much). They also ask for half the answers to be right. */
export const advanced = (c: Career) => (c.ac.all ?? 0) * 6 + Object.entries(c.ac).reduce((a, [k, v]) => a + (k === 'all' ? 0 : v!), 0) >= BAL.advanced.total;
/** Share (0-100) of every answer given in these subjects that was right: the same figure the study record shows. */
export function understood(g: Game, subs: Subj[]): number {
  let n = 0, ok = 0; for (const [id, h] of Object.entries(g.hist)) { const q = QMAP.get(id); if (q && subs.includes(q.s)) { n += h.n; ok += h.ok; } }
  return n ? Math.round((ok / n) * 100) : 0;
}
export const expName = (k: string) => EXP[k] ?? k;
export function needs(g: Game, c: Career): Need[] {
  const f = scale(g), out: Need[] = [], r = (v: number) => Math.round(v * f.ac), rl = (v: number) => Math.round(BAL.start.life + (v - BAL.start.life) * f.life);
  for (const [k, v] of Object.entries(c.ac)) {
    if (k === 'all') { const low = [...SUBJ].sort((a, b) => g.ac[a] - g.ac[b])[0]; out.push({ k: low, label: `전 과목 (가장 낮은 ${NAME[low]})`, have: g.ac[low], need: r(v!), part: 'ac', wide: true }); }
    else if (k === 'best') { const top = [...SUBJ].sort((a, b) => g.ac[b] - g.ac[a])[0]; out.push({ k: top, label: `주력 교과 (${NAME[top]})`, have: g.ac[top], need: r(v!), part: 'ac' }); }
    else out.push({ k, label: NAME[k], have: g.ac[k as Subj], need: r(v!), part: 'ac' });
  }
  // Deep knowledge of one subject helps with its neighbours: half of what is above a need counts towards another subject.
  const own = out.filter((n) => !c.ac.all); let spare = Math.floor(own.reduce((a, n) => a + Math.max(0, n.have - n.need), 0) / 2);
  for (const n of own) { const b = Math.min(spare, Math.max(0, n.need - n.have)); if (b > 0) { n.bonus = b; n.have += b; spare -= b; } }
  if (advanced(c)) out.push({ k: 'journal', label: '필요한 과목의 정답률', have: understood(g, c.ac.all ? SUBJ : own.map((n) => n.k as Subj)), need: BAL.advanced.right, part: 'know' });
  for (const [k, v] of Object.entries(c.life)) out.push({ k, label: NAME[k], have: g.life[k as Life], need: rl(v!), part: 'life' });
  if (c.exp) out.push({ k: c.exp[0], label: expName(c.exp[0]), have: g.exp[c.exp[0]] ?? 0, need: Math.max(1, Math.ceil(c.exp[1] * f.exp)), part: 'exp' });
  return out;
}
export const eligible = (g: Game, c: Career) => c.id !== 'none' && needs(g, c).every((n) => n.have >= n.need);
export const readiness = (g: Game, c: Career) => { const n = needs(g, c); return n.length ? n.reduce((a, b) => a + Math.min(1, b.have / b.need), 0) / n.length : 0; };
/** Fit = how demanding the job is, plus how much of the player's strength and experience it uses. No randomness. */
export function fit(g: Game, c: Career): number {
  const f = scale(g).ac, acTop = Math.max(...SUBJ.map((s) => g.ac[s])), lifeTop = Math.max(...LIFE.map((l) => g.life[l])), n = needs(g, c);
  const use = (p: 'ac' | 'life', top: number) => { const x = n.filter((q) => q.part === p); return x.length ? x.reduce((a, b) => a + (b.wide ? SUBJ.reduce((t, s) => t + g.ac[s], 0) / 6 : b.have), 0) / x.length / Math.max(1, top) : 0; };
  const hard = n.reduce((a, b) => a + (b.part === 'exp' || b.part === 'know' ? 0 : b.need * (b.wide ? 3 : 1)), 0) / f / 10;
  const e = c.exp ? Math.min(3, (g.exp[c.exp[0]] ?? 0) / Math.max(1, c.exp[1] * f)) : 0;
  return hard + use('ac', acTop) * 40 + use('life', lifeTop) * 25 + e * 8;
}
export function decide(g: Game): Career {
  const wish = CAREERS.find((c) => c.id === g.wish);
  if (wish && eligible(g, wish)) return wish;
  return CAREERS.filter((c) => eligible(g, c)).sort((a, b) => fit(g, b) - fit(g, a) || CAREERS.indexOf(a) - CAREERS.indexOf(b))[0] ?? CAREERS.find((c) => c.id === 'none')!;
}
/** Activities that raise what is still missing. */
export const HINT: Record<string, string> = {
  korean: '국어 공부', math: '수학 공부', social: '사회 공부', science: '과학 공부', english: '영어 공부', practical: '실과 공부',
  body: '운동', focus: '독서나 도서관 활동', social2: '토론이나 국제 교류', create: '미술이나 메이커 제작', journal: '문제를 차근차근 맞히기', duty: '봉사나 보호소 활동', conf: '토론, 대회 참가',
};
export const advice = (g: Game, c: Career) => needs(g, c).filter((n) => n.have < n.need).map((n) => (n.part === 'exp' ? `${n.label} 참여` : HINT[n.k]));
