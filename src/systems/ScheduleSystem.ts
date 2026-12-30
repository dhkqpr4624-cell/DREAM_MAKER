import type { Activity, Game } from '../types/index.ts';
import { ACT, BAL, NAME, act, meal } from './data.ts';
import { real, subjOf } from './YearSystem.ts';
import { canPay, mealFor, mealNow } from './EconomySystem.ts';
import { prof } from './ProgressSystem.ts';
import { clothCost, levelOf } from './ConditionSystem.ts';
import { dayChance, fade, simulated } from './ActivitySystem.ts';
import { contest } from './ContestSystem.ts';
/** Closed activities are never shown; this is the last guard behind the screens. */
export const locked = (g: Game, a: Activity): string | null => (g.open.includes(a.id) ? null : '아직 할 수 없는 활동');
export const streakCat = (a: Activity) => (a.cat === 'study' ? 'study' : a.cat === 'work' ? 'work' : a.id === 'rs_home' ? 'home' : 'other');
export const streakPen = (sc: string, n: number) => (BAL.streak as Record<string, Record<string, Record<string, number>>>)[sc]?.[n >= 4 ? '4' : n === 3 ? '3' : ''];
/** Wage: the base is certain, every day that goes well adds a bonus on top. */
export const wage = (a: Activity, ok: number, worked = 5) => Math.round((a.money * worked) / BAL.week.questions * (1 + BAL.week.workBonus[ok]));
/** What the month will bring, meal plan and fees included. Quiz results and unexpected events are ranges or left out. */
export function forecast(g: Game, slots: (string | null)[]) {
  const paid = mealNow(g), plan = paid ?? mealFor(g), fee = g.contest && g.tx['fee:' + g.m] === undefined ? contest(g.contest).fee : 0, mealCost = paid ? 0 : mealFor(g, g.money - fee).price;
  let e = g.energy, s = g.stress, m = Math.max(0, g.money - mealCost - fee), lo = m, inc: [number, number] = [0, 0], out = 0, mul = 1;
  const sum: Record<string, [number, number]> = {}, W = BAL.week, P = prof(g), warn: string[] = [], st = { ...g.streak };
  if (!paid && plan.id !== g.meal) warn.push(`돈이 모자라 이번 달은 ${plan.name}으로 지내요. (${meal(g.meal).name} ${meal(g.meal).price}G)`);
  const rows = slots.map((id, w) => {
    if (!id) return null;
    const a = act(id), sc = streakCat(a), free = !canPay(g, a, m), cost = free || a.cat === 'work' ? 0 : a.money, pay: [number, number] = a.cat === 'work' ? [wage(a, 0), wage(a, 5)] : [0, 0], forced = a.cat !== 'rest' && (e <= 0 || s >= 100);
    if (sc === st.cat) st.n++; else { st.cat = sc; st.n = 1; }
    const pen = streakPen(sc, st.n), one = forced ? act('rs_home') : a, cl = clothCost(g, one);
    if (!free && !canPay(g, a, lo)) warn.push(`${w + 1}주: 앞 주의 수입에 따라 돈이 모자랄 수 있어요.`);
    // Ranges run from every answer wrong to every answer right. Energy, stress and fees do not depend on answers.
    mul = Math.min(e < BAL.tired.energyLow ? BAL.tired.mulLow : e < BAL.tired.energy ? BAL.tired.mul : 1, s >= BAL.stressed.stressHigh ? BAL.stressed.mulHigh : s >= BAL.stressed.stress ? BAL.stressed.mul : 1);
    const d: Record<string, [number, number]> = {}, put = (k: string, a0: number, b0: number) => { const q = (d[k] ??= [0, 0]), r = (sum[k] ??= [0, 0]), x = Math.round(a0), y = Math.round(b0); q[0] += x; q[1] += y; r[0] += x; r[1] += y; }, hi = one.cat === 'rest' ? [1, 1] : one.cat === 'study' ? [W.studyLife[0], W.studyLife[5]] : [W.life[0], W.life[5]];
    if (one.cat === 'study' && one.subj.length) put(real(g, one.subj[0]), 0, W.studyGain[5] * P.ac); else if (one.cat !== 'rest' && !simulated(one)) for (const k of subjOf(g, one)) put(k, 0, W.side * Math.ceil(W.questions / Math.max(1, subjOf(g, one).length)) * P.ac);
    if (!(free && one.cat === 'study')) for (const [k, v] of Object.entries(one.life)) put(k, v! * hi[0] * P.life * (one.cat === 'rest' ? 1 : mul * fade(g, one)), v! * hi[1] * P.life * (one.cat === 'rest' ? 1 : mul * fade(g, one)));
    for (const [k, v] of Object.entries(one.minus ?? {})) put(k, v!, v!);
    if (forced) warn.push(`${w + 1}주: 더 버티기 어려워 휴식으로 바뀔 수 있어요.`);
    if (free) warn.push(a.cat === 'study' ? `${w + 1}주: 돈이 모자라 무료 자율 학습으로 진행해요.` : `${w + 1}주: 돈이 모자라 집에서 쉬게 돼요.`);
    if (pen) warn.push(`${w + 1}주: 같은 종류의 일정이 ${st.n}주째예요. (${Object.entries(pen).map(([k, v]) => `${NAME[k]} ${v > 0 ? '+' : ''}${v}`).join(', ')})`);
    const chance = simulated(one) ? dayChance(g, one, e, s) : 0;
    const de = one.energy + cl.energy, ds = one.stress + cl.stress + (pen?.stress ?? 0), e1 = Math.max(0, Math.min(100, e + de)), s1 = Math.max(0, Math.min(100, s + ds)), lv = levelOf(e1, s1).id;
    if (one.cat !== 'rest' && lv === 'limit') warn.push(`${w + 1}주: 이대로면 ${e1 <= 0 ? '기력이 바닥나요' : '스트레스가 한계에 닿아요'}. 쉬는 주를 넣어 주세요.`); else if (one.cat !== 'rest' && lv === 'risk') warn.push(`${w + 1}주: 많이 지칠 수 있어요.`);
    e = Math.max(0, Math.min(100, e1 + plan.week.energy)); s = Math.max(0, Math.min(100, s1 + plan.week.stress)); m = Math.max(0, m + cost + pay[1]); lo = Math.max(0, lo + cost + pay[0]); inc = [inc[0] + pay[0], inc[1] + pay[1]]; out -= cost;
    return { chance: simulated(one) ? chance : undefined, e, s, m, lo, de, ds, cost, pay, d, forced, free, pen: !!pen, cloth: cl, lv, risk: lv };
  });
  return { rows, e, s, m, lo, inc, out, sum, warn, meal: plan, mealCost, fee };
}
export const available = (g: Game, cat: Activity['cat']) => ACT.filter((a) => a.cat === cat && !locked(g, a) && !g.news.includes(a.id));
