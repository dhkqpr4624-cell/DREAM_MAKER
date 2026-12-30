import type { Activity, Delta, Game, NpcId, QAns, Result, Subj } from '../types/index.ts';
import { real, reals, subjOf, topicsOf } from './YearSystem.ts';
import { BAL, bank, FRIENDS, NAME, QMAP, act, npc } from './data.ts';
import { add, conditionMul } from './StatSystem.ts';
import { prof, refresh } from './ProgressSystem.ts';
import { clothCost } from './ConditionSystem.ts';
import { gradeOf, pick, weakest } from './QuizSystem.ts';
import { book, canPay, mealNow } from './EconomySystem.ts';
import { rand } from '../utils/rng.ts';
import { josa } from '../utils/ko.ts';
import { JOB_FITS, FIT_NAME } from '../art/look.ts';
import { streakCat, streakPen, wage } from './ScheduleSystem.ts';

/** The tag that counts how often this activity was done. */
export const tagOf = (a: Activity) => a.tags[a.tags.length - 1];
export const levelOf = (n: number) => { let l = 0; for (const x of BAL.level) if (n >= x) l++; return l; };
export const proficiency = (g: Game, a: Activity) => levelOf(g.exp[tagOf(a)] ?? 0);
/** 1 to 3, from what the activity asks before it opens and how tiring it is. */
export const difficulty = (a: Activity) => (a.cat === 'rest' ? 0 : 1 + (a.unlock ? 1 : 0) + (a.energy <= -18 ? 1 : 0));
/** Only for finishing a seven-attempt week from a version 3 save. New weeks never use it. */
export function chance(g: Game, a: Activity): number {
  const c = BAL.legacy.attempts, ks = Object.keys(a.life) as (keyof Game['life'])[], skill = ks.length ? ks.reduce((t, k) => t + g.life[k], 0) / ks.length / BAL.cap.life : 0;
  const v = c.base + c.skill * skill + c.proficiency * (proficiency(g, a) - 1) - c.hard * (difficulty(a) - 1) - (g.energy < 30 ? c.veryTired : g.energy < 50 ? c.tired : 0) - (g.stress >= 80 ? c.veryStressed : g.stress >= 60 ? c.stressed : 0);
  return Math.max(c.min, Math.min(c.max, v));
}
/** Work and exercise ask no questions: how a day goes depends on the player. */
export const simulated = (a: Activity) => !!a.stats;
/** The chance that one day goes well: the abilities the work needs, the weeks already spent on it, how hard it is, and how tired the player is. */
export function dayChance(g: Game, a: Activity, e = g.energy, s = g.stress): number {
  const J = BAL.sim, T = prof(g).contest, ks = reals(g, a.stats ?? []), val = (k: string) => Math.min(1, (g.ac as Record<string, number>)[k] !== undefined ? (g.ac as Record<string, number>)[k] / T.ac : (g.life as Record<string, number>)[k] / T.life);
  const skill = ks.length ? ks.reduce((t, k) => t + val(k), 0) / ks.length : 0, weeks = (g.exp[tagOf(a)] ?? 0) / prof(g).career.exp, exp = 1 - Math.exp(-weeks / J.expHalf);
  const v = J.base + J.skill * skill + J.exp * exp - J.hard * (difficulty(a) - 1) - (e < 30 ? J.veryTired : e < 50 ? J.tired : 0) - (s >= 80 ? J.veryStressed : s >= 60 ? J.stressed : 0);
  return Math.max(J.min, Math.min(J.max, v));
}
export const chanceWord = (p: number) => (p >= 0.8 ? '아주 익숙해요' : p >= 0.62 ? '잘할 수 있어요' : p >= 0.45 ? '해 볼 만해요' : '아직 서툴러요');
/** A new week: five days. Rest is one scene with nothing to pass or fail. */
export const weekDays = (a: Activity) => (a.cat === 'rest' ? 'r' : simulated(a) ? 'wwwww' : 'q'.repeat(BAL.week.questions));
/** The same activity over and over teaches a little less each time, but never less than half. */
export const fade = (g: Game, a: Activity) => Math.max(BAL.fade.min, 1 - BAL.fade.step * Math.max(0, (g.exp[tagOf(a)] ?? 0) / prof(g).career.exp - BAL.fade.from));
export const isLegacy = (days: string) => days.length === 7;
/** The version 3 layout, kept for old saves. */
export function legacyDays(cat: string, q: number): string {
  const n = BAL.legacy.attempts.perWeek; if (cat === 'rest') return 'r'.repeat(n);
  const at = new Set(Array.from({ length: Math.min(q, n) }, (_, j) => Math.floor(((j + 0.5) * n) / Math.min(q, n)))); return Array.from({ length: n }, (_, i) => (at.has(i) ? 'q' : 'p')).join('');
}
export const practise = (g: Game, id: string) => (rand(g) < chance(g, act(id)) ? 1 : 0);
/** What the coming week will take, fixed on Monday: the activity, a run of similar weeks, and unsuitable clothes. */
export function weekCost(g: Game, id: string): { cost: [number, number]; cloth: number } {
  const a = act(id), sc = streakCat(a), pen = streakPen(sc, sc === g.streak.cat ? g.streak.n + 1 : 1), c = clothCost(g, a);
  return { cost: [a.energy + c.energy + (pen?.energy ?? 0), a.stress + c.stress + (pen?.stress ?? 0)], cloth: c.lv };
}
/** Exactly five different questions for the week. Units that suit the activity come first; when those are used up, the whole subject. */
export function questionsFor(g: Game, id: string): string[] {
  const a = act(id), n = BAL.week.questions; if (a.cat === 'rest' || simulated(a)) return [];
  const subs: Subj[] = a.subj.length ? subjOf(g, a) : weakest(g, 3), tp = topicsOf(g, a), out: string[] = [];
  for (let i = 0; i < n; i++) {
    const s = subs[(i + (a.cat === 'study' ? 0 : g.m + g.w)) % subs.length], near = tp.filter((x) => x.startsWith(s + ':')).map((x) => x.split(':')[1]);
    const one = (near.length ? pick(g, s, 1, out, (q) => near.includes(q.u) && !g.hist[q.id]?.last) : []).concat(pick(g, s, 1, out))[0] ?? bank(g.grade).filter((q) => q.s === s && !out.includes(q.id)).sort((x, y) => (g.hist[x.id]?.n ?? 0) - (g.hist[y.id]?.n ?? 0))[0].id; out.push(one);
  }
  return out;
}
/** Applies a finished week once. `worth` is each answer's value (0 when wrong). */
export function resolve(g: Game, w: number, id: string, ans: QAns[], worth: number[], forced: boolean, days = '', res: number[] = [], day?: { from: [number, number]; who?: string; cloth?: number }): Result {
  const a = act(id), d: Delta[] = [], notes: string[] = [], push = (k: string, v: number) => { const x = add(g, k, v); if (x) d.push(x); };
  const sim = days.includes('w'), n = sim ? [...days].filter((x) => x === 'w').length : ans.length, ok = sim ? res.filter((x, i) => days[i] === 'w' && x === 1).length : ans.filter((x) => x.ok).length, grade = n ? gradeOf(ok, n) : null, free = !canPay(g, a), mul = conditionMul(g), P = prof(g), sp = P.ac, lf = P.life, worked = a.cat === 'rest' ? 5 : day ? [...days].filter((x) => x === 'q' || x === 'w').length : 5, most = worked >= 3;
  const thin = a.cat === 'rest' ? 1 : fade(g, a);
  // A version 3 week keeps its own table; a new week is paid by how many of the five were right.
  const old = isLegacy(days), W = BAL.week, L = BAL.legacy, pr = old ? [...days].map((x, i) => (x === 'p' ? res[i] : -1)).filter((x) => x >= 0) : [], yld = pr.length ? L.attempts.yield[0] + L.attempts.yield[1] * (pr.reduce((x, y) => x + y, 0) / pr.length) : 1, lv0 = proficiency(g, a);
  if (a.cat === 'study') {
    // Condition never touches knowledge: academic gain depends on answers alone.
    const base = old ? L.studyGain[grade!] : W.studyGain[ok], avg = ok ? worth.reduce((x, y) => x + y, 0) / ok : 0;
    if (a.subj.length) push(real(g, a.subj[0]), Math.max(base * avg * sp, ok ? 1 : 0));
    else { const by: Record<string, number> = {}; ans.forEach((x, i) => { if (x.ok) { const s = QMAP.get(x.id)!.s; by[s] = (by[s] ?? 0) + (old ? 5 : W.studyGain[1] * 0.9) * worth[i] * sp; } }); for (const [s, v] of Object.entries(by)) push(s, Math.max(1, v)); }
    if (avg < 1 && ok) notes.push('이미 맞혔던 문제는 능력치가 조금만 올라요.');
  } else { const by: Record<string, number> = {}; ans.forEach((x, i) => { if (x.ok) { const s = QMAP.get(x.id)!.s; by[s] = (by[s] ?? 0) + (old ? BAL.perCorrect : W.side) * worth[i] * sp; } }); for (const [s, v] of Object.entries(by)) push(s, Math.max(1, v)); }
  const lm = (a.cat === 'rest' ? 1 : (old ? (a.cat === 'study' ? L.studyLife[grade!] : L.workLife[grade!]) : a.cat === 'study' ? W.studyLife[ok] : W.life[ok]) * mul * yld) * (a.cat === 'rest' ? 1 : lf * thin);
  if (!worked) notes.push('이번 주는 쉬면서 몸을 돌봤어요.');
  else if (free && a.cat === 'study') notes.push('돈을 쓰지 않는 자율 학습으로 진행했어요.');
  else for (const [k, v] of Object.entries(a.life)) push(k, v! * lm);
  if (most) for (const [k, v] of Object.entries((old ? (L.minus as Record<string, Partial<Record<string, number>>>)[a.id] : a.minus) ?? {})) push(k, v!);
  if (mul < 1 && a.cat !== 'rest') notes.push('지친 상태라 생활 능력이 덜 올랐어요.');
  if (thin < 0.9 && !!worked) notes.push('손에 익은 활동이라 생활 능력은 조금 덜 올랐어요.');
  if (grade === 'great') push('conf', BAL.confFromGreat * lf);
  if (!day) { push('energy', a.energy); push('stress', a.stress); }
  const pay = a.cat === 'work' ? (day ? wage(a, ok, worked) : a.money * L.workPay[grade!] * yld) : (a.money * worked) / 5;
  if (!free) { const x = book(g, a.cat === 'work' ? 'wage' : a.cat, Math.round(pay)); if (x) d.push(x); }
  if (sim && a.cat === 'work' && worked) { const base = wage(a, 0, worked), more = wage(a, ok, worked) - base; notes.push(`기본 급여 ${base}G${more ? `에 잘한 날 ${ok}일의 보너스 ${more}G를 더 받았어요.` : '를 받았어요.'}`); }
  const sc = streakCat(a);
  g.streak = sc === g.streak.cat ? { cat: sc, n: g.streak.n + 1 } : { cat: sc, n: 1 };
  const pen = streakPen(sc, g.streak.n);
  if (pen) { if (!day) for (const [k, v] of Object.entries(pen)) push(k, v); notes.push(`비슷한 일정이 ${g.streak.n}주째 이어졌어요.`); }
  if (day?.cloth) notes.push('계절에 맞지 않는 옷 때문에 조금 더 지쳤어요.');
  if (most) for (const t of a.tags) g.exp[t] = (g.exp[t] ?? 0) + 1;
  // Promises of this kind were made before version 7. One that is still open can be kept.
  if (g.promise && !g.promise.done && g.promise.act === id && most) {
    g.promise.done = true; push(g.promise.npc, BAL.aff.promise * P.rel); notes.push(`${josa(npc(g.promise.npc).name, '와과')} 한 약속을 지켰어요!`);
  }
  if (a.friend) {
    const met = FRIENDS.filter((f) => g.met.includes(f)), who = (g.mate ?? met.sort((x, y) => g.aff[y] - g.aff[x])[0]) as NpcId | undefined;
    if (who) { push(who, BAL.aff.play * P.rel); notes.push(`${josa(npc(who).name, '와과')} 즐거운 시간을 보냈어요.`); }
  }
  if (day?.who && most && g.met.includes(day.who) && !a.friend) { push(day.who, BAL.aff.together * P.rel); notes.push(`${josa(npc(day.who).name, '와과')} 같은 곳에서 시간을 보냈어요.`); }
  const plan = day ? mealNow(g) : null, meal = plan ? { id: plan.id, ...plan.week } : undefined;
  if (plan) { add(g, 'energy', plan.week.energy); add(g, 'stress', plan.week.stress); }
  if (day) for (const [i, k] of (['energy', 'stress'] as const).entries()) { const v = Math.round(g[k] - day.from[i]); if (v) d.push({ k, v }); }
  if (id === 'rs_trip') g.memories.push({ m: g.m, id: 'trip', t: '기차 여행의 추억', bg: 'trip' });
  refresh(g);
  for (const [f, t] of Object.entries(JOB_FITS)) if (t === tagOf(a) && g.exp[t] >= 3 && !g.outfits.includes(f)) { g.outfits.push(f); notes.push(`새 옷을 받았어요: ${FIT_NAME[f]}!`); }
  const lv1 = proficiency(g, a); if (lv1 > lv0) notes.push(`${a.name} 숙련도가 ${lv1}단계로 올랐어요!`);
  const won = res.filter(Boolean).length; g.acts.push({ m: g.m, w, a: id, g: grade, d: d.map((x) => [x.k, x.v]), ok: day ? ok : won, n: day ? n : res.length });
  if (forced) notes.unshift('몸과 마음이 한계예요. 이번 주는 쉬어 가기로 했어요.');
  return { act: id, label: free && a.cat === 'study' ? `${NAME[a.subj[0]] ?? ''} 자율 학습` : a.name, grade, ok, n, d, notes, forced, free, meal, w, days, res, tag: tagOf(a), lv: [lv0, lv1] };
}
