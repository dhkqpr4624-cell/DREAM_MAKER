import type { Activity, Game } from '../types/index.ts';
import { BAL, item, meal, MEALS } from './data.ts';
import { add } from './StatSystem.ts';
/** Studying is never blocked by money: without the fee it becomes free self-study, with no life-skill bonus. */
export const canPay = (g: Game, a: Activity, money = g.money) => a.money >= 0 || money >= -a.money;
/** Every coin in or out goes through here, so the record and the purse always agree. */
export function book(g: Game, k: string, v: number) { const d = add(g, 'money', v); if (d) { g.ledger.push({ m: g.m, w: g.w, k, v: d.v }); if (g.ledger.length > 600) g.ledger.splice(0, g.ledger.length - 600); } return d; }
/** The plan that will really be used: the chosen one, or the family table when the purse is too light. */
export const mealFor = (g: Game, money = g.money) => (money >= meal(g.meal).price ? meal(g.meal) : MEALS.find((m) => m.free)!);
/** Charged once a month, when the schedule is confirmed. The key in `tx` makes a second charge impossible. */
export function payMeal(g: Game) { const key = 'meal:' + g.m; if (g.tx[key] !== undefined) return; const m = mealFor(g); g.tx[key] = MEALS.indexOf(m); if (m.price) book(g, 'plan', -m.price); if (m.id !== g.meal) g.toast.push(`이번 달은 ${m.name}으로 지내요.`); }
export const mealNow = (g: Game) => (g.tx['meal:' + g.m] !== undefined ? MEALS[g.tx['meal:' + g.m]] ?? null : null);
/** A dish ordered at a restaurant: eaten at once, counted with snacks, never part of the monthly plan. */
export function order(g: Game, id: string): string | null {
  const it = item(id); if (!it || (it.kind !== 'meal' && it.kind !== 'food')) return '주문할 수 없어요.'; if (g.money < it.price) return '소지금이 부족해요.'; if (g.foods >= BAL.foodPerMonth) return `이번 달은 충분히 먹었어요. (한 달 ${BAL.foodPerMonth}번)`;
  g.foods++; book(g, 'eatout', -it.price); if (it.energy) add(g, 'energy', it.energy); if (it.stress) add(g, 'stress', it.stress); return null;
}
export function buy(g: Game, id: string): string {
  const it = item(id);
  if (g.money < it.price) return '소지금이 부족해요.';
  if (it.kind === 'cloth' && g.outfits.includes(it.outfit!)) return '이미 가지고 있어요.';
  if (it.kind === 'furni' && g.items[id]) return '이미 가지고 있어요.';
  if (it.kind === 'meal') return '음식점에서 주문할 수 있어요.';
  book(g, it.kind, -it.price);
  if (it.kind === 'cloth') g.outfits.push(it.outfit!); else g.items[id] = (g.items[id] ?? 0) + 1;
  return `${it.name} 구입 완료!`;
}
export function eat(g: Game, id: string): string {
  const it = item(id);
  if (!g.items[id]) return '가지고 있지 않아요.';
  if (g.foods >= BAL.foodPerMonth) return `간식과 외식은 한 달에 ${BAL.foodPerMonth}번까지예요.`;
  g.items[id]--; g.foods++;
  if (it.energy) add(g, 'energy', it.energy);
  if (it.stress) add(g, 'stress', it.stress);
  return `${it.name}, 잘 먹었습니다!`;
}
