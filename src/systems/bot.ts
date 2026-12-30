// An automatic player for balancing and tests. It plays through the same reducer as the real game.
import { real, subjects, wants } from './YearSystem.ts';
import type { Career, Game, Question, Year } from '../types/index.ts';
import { ACT, CAREERS, FRIENDS, ITEMS, LIFE, MEALS, QMAP, SUBJ, act } from './data.ts';
import { type Action, CONFIG, mayMeet, newGame, reduce, wrongIds } from './Game.ts';
import { locked } from './ScheduleSystem.ts';
import { seasonOf } from './CalendarSystem.ts';
import { wearing } from './ConditionSystem.ts';
import { ability, contestsIn } from './ContestSystem.ts';
import { have, meets, threshold } from './ProgressSystem.ts';
import { needs, part } from './CareerSystem.ts';
import { distinct } from './QuizSystem.ts';
import { DEFAULT_LOOK } from '../art/look.ts';
import { offered, whoIsAt } from './RelationshipSystem.ts';
export type Plan = (g: Game, w: number, r: () => number, sofar: string[]) => string;
const rnd = (seed: number) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
export const wrongFor = (q: Question): unknown => (q.t === 'choice' ? ((q.a[0] as number) + 1) % q.c!.length : q.t === 'order' || q.t === 'match' ? [...q.a].reverse().map((x, i, l) => (l.every((y, j) => y === q.a[j]) ? l[(i + 1) % l.length] : x)) : q.t === 'number' ? '99991' : '모름');
export const rightFor = (q: Question): unknown => (q.t === 'choice' ? q.a[0] : q.t === 'order' || q.t === 'match' ? q.a : q.a[0]);
const REST = ['rs_home', 'rs_walk', 'rs_hobby', 'rs_friend'];
export function targeted(c: Career, social = false): Plan {
  return (g, _w, r, sofar) => {
    let e = g.energy, s = g.stress; for (const x of sofar) { e = Math.min(100, e + act(x).energy + 3); s = Math.max(0, s + act(x).stress - 1); }
    if (e < 34 || s > 66) return social ? 'rs_friend' : e < 34 ? 'rs_home' : 'rs_walk';
    const open = ACT.filter((a) => a.cat !== 'rest' && !locked(g, a)), n = needs(g, c).map((x) => ({ ...x, gap: 1 - part(x) })).filter((x) => x.gap > 0).sort((a, b) => b.gap - a.gap);
    const minNeed = 150; if (g.money < minNeed && !sofar.some((x) => act(x).cat === 'work')) { const j = ['wk_digital', 'wk_museum', 'wk_bakery', 'wk_mart', 'wk_cafe', 'wk_flower'].find((x) => !locked(g, act(x))); if (j) return j; }
    const cnt = (id: string) => sofar.filter((x) => x === id).length;
    for (const x of n) {
      const cand = x.part === 'act' ? open.filter((a) => a.tags.includes(x.k)) : x.part === 'feat' ? [] : x.part === 'know' ? open.filter((a) => a.cat === 'study' && a.subj[0] && a.subj[0] in wants(g, c)) : x.part === 'ac' ? open.filter((a) => a.id === 'st_' + x.k) : open.filter((a) => (a.life as Record<string, number>)[x.k] > 3).sort((a, b) => (b.life as Record<string, number>)[x.k] - (a.life as Record<string, number>)[x.k]);
      if (cand.length) return cand.slice(0, 2)[Math.floor(r() * Math.min(2, cand.length))].id;
      // A closed activity: do what opens it.
      if (x.part === 'act') { const t = ACT.find((a) => a.tags.includes(x.k)); if (t && !meets(g, t)) for (const line of t.unlock ?? []) { const c = line.split(' ').map((y) => y.split('>=')).find(([k, v]) => have(g, k) < threshold(g, k, +v)); if (!c || c[0].startsWith('visit')) continue; return (SUBJ as string[]).includes(c[0]) ? 'st_' + real(g, c[0]) : c[0].startsWith('self_') && !locked(g, act('sf_' + c[0].slice(5))) ? 'sf_' + c[0].slice(5) : 'sf_volunteer'; } }
    }
    const low = [...subjects(g.grade)].sort((a, b) => distinct(g, a) - distinct(g, b))[0];
    return cnt('st_' + low) ? 'wk_cafe' : 'st_' + low;
  };
}
const of = (g: Game, i: number) => { const l = subjects(g.grade); return l[i % l.length]; };
const seq = (ids: string[]): Plan => (g, w) => { const id = ids[(g.m * 4 + w) % ids.length]; return locked(g, act(id)) ? 'st_free' : id; };
const managed = (work: (g: Game, w: number, r: () => number) => string): Plan => (g, w, r, sofar) => {
  let e = g.energy, s = g.stress; for (const x of sofar) { e = Math.min(100, e + act(x).energy + 3); s = Math.max(0, s + act(x).stress - 1); }
  if (e < 34 || s > 66) return e < 34 ? 'rs_home' : 'rs_walk';
  const id = work(g, w, r); return locked(g, act(id)) ? 'st_free' : id;
};
/** Work comes in when the purse would not last the month, as a careful player would do. */
const thrifty = (g: Game, id: string, w: number, need = 130): string => { if (g.money >= need || w > 1) return id; return ['wk_digital', 'wk_museum', 'wk_bakery', 'wk_mart', 'wk_cafe', 'wk_flower'].find((x) => !locked(g, act(x)))!; };
export const PLANS: Record<string, Plan> = {
  '공부만 반복': (g, w, r, l) => seq(subjects(g.grade).map((s) => 'st_' + s))(g, w, r, l),
  '아르바이트만 반복': seq(['wk_cafe', 'wk_library', 'wk_flower', 'wk_mart']),
  '휴식만 반복': seq(REST),
  '학업 중심': managed((g, w) => thrifty(g, w === 3 ? 'sf_read' : 'st_' + of(g, g.m * 3 + w), w)),
  '아르바이트 중심': managed((g, w) => (w === 3 ? 'st_' + of(g, g.m) : ['wk_digital', 'wk_museum', 'wk_bakery', 'wk_mart', 'wk_cafe', 'wk_library'].filter((x) => !locked(g, act(x)))[w % 2] ?? 'wk_flower')),
  '자기계발 중심': managed((g, w) => thrifty(g, w === 3 ? 'st_' + of(g, g.m) : ['sf_sport', 'sf_art', 'sf_read', 'sf_volunteer', 'sf_music', 'sf_debate'].filter((x) => !locked(g, act(x)))[(g.m * 3 + w) % 4], w)),
  '균형 육성': managed((g, w) => (w === 0 || w === 2 ? 'st_' + of(g, g.m * 2 + (w >> 1)) : w === 1 ? thrifty(g, ['wk_cafe', 'sf_read', 'wk_library', 'sf_volunteer'][g.m % 4], 1, 180) : ['sf_art', 'sf_sport', 'st_free', 'wk_flower'][g.m % 4])),
  '한 과목 집중(과학)': managed((g, w) => thrifty(g, w === 3 ? 'sf_read' : 'st_science', w)),
  '친구 관계 중심': managed((g, w) => thrifty(g, w === 3 ? 'rs_friend' : w === 1 ? 'sf_volunteer' : 'st_' + of(g, g.m * 2 + w), w)),
};
export interface Stats { over: number; low: number; broke: number; support: number; contests: number; wins: number; months: number[] }
/** Plays a whole game the way a person would: chooses meals, buys season clothes, enters contests. `social`: spends outings on friends. `careless`: never rests when tired. */
export function play(plan: Plan, acc: number, seed: number, o: { social?: boolean; wish?: string; grade?: Year; months?: 12 | 24 | 36; /** What to answer when feelings come up: yes, not now, or (by default) friendship. */ love?: boolean | 'hold'; /** Friends to look for. None given: anybody. */ only?: string[]; onStep?: (g: Game) => void } = {}): { g: Game; answered: number; steps: number; stats: Stats } {
  const r = rnd(seed), T: Stats = { over: 0, low: 9999, broke: 0, support: 0, contests: 0, wins: 0, months: [] }; let answered = 0, steps = 0, retry = 0;
  let g = newGame({ name: '봄이', look: DEFAULT_LOOK, bday: 5, wish: o.wish ?? '', grade: o.grade }, { ...CONFIG, months: o.months ?? 24 }, seed);
  const act1 = (a: Action) => { g = reduce(g, a); steps++; T.low = Math.min(T.low, g.money); o.onStep?.(g); };
  const dress = () => { const se = seasonOf(g.m), lv = (f: string) => wearing(f, se).lv; if (!lv(g.look.outfit)) return; let f = g.outfits.find((x) => !lv(x)); if (!f && !g.step && g.money > 190) { const it = ITEMS.filter((i) => i.outfit && !lv(i.outfit)).sort((a, b) => a.price - b.price)[0]; act1({ t: 'buy', id: it.id }); f = it.outfit; } if (f) act1({ t: 'wear', look: { outfit: f, scheme: 'Default', colors: {} } }); };
  const PL = ['cafe', 'digital', 'bakery', 'park', 'community', 'museum', 'cinema', 'library', 'school', 'sciencehall', 'gym'];
  while (steps < 120000) {
    const st = g.step;
    if (!st) {
      while (g.news.length) act1({ t: 'news' });
      const bad = wrongIds(g).length;
      if (bad >= 5 && g.m % 2 === 0 && !g.flags.includes('r' + g.m)) { g.flags.push('r' + g.m); act1({ t: 'review' }); continue; }
      if (o.social) for (const loc of [...PL, 'shop']) for (const f of whoIsAt(g, loc)) if ((!o.only || o.only.includes(f)) && !g.step && g.outings > 0 && !g.talked.includes(f)) {
        act1({ t: 'talk', who: f, loc });
        const gid = 'g_box'; if (!g.step && g.money > 260) { act1({ t: 'buy', id: gid }); act1({ t: 'gift', who: f, id: gid, loc }); }
      }
      if (g.step) continue;
      if (o.social && !g.date && !g.invite && g.met.length) { const f = [...g.met].filter((x) => !o.only || o.only.includes(x)).sort((a, b) => (g.dates[a] ?? 0) - (g.dates[b] ?? 0))[0] as never; if (f) act1({ t: 'ask', who: f, loc: ['park', 'cafe', 'library', 'cinema', 'museum'][g.m % 5] }); }
      if (g.invite) act1({ t: 'reply', yes: !!o.social });
      if (g.date && g.outings > 0 && mayMeet(g)) { act1({ t: 'date', loc: g.date.loc }); if (g.step) continue; }
      while (g.outings > 0 && !g.step) { const left = PL.filter((p) => !g.talked.includes('!' + p)), loc = left.find((p) => !g.exp['visit_' + p]) ?? left[(g.m + g.outings) % left.length]; act1({ t: 'outing', loc }); act1({ t: 'home' }); }
      if (g.step) continue; if (g.next.length) { act1({ t: 'story', id: '' }); if (g.step) continue; }
      dress();
      if (o.social && g.met.length) act1({ t: 'mate', who: [...FRIENDS].filter((f) => g.met.includes(f) && (!o.only || o.only.includes(f) || !g.met.some((x) => o.only!.includes(x)))).sort((a, b) => g.aff[a] - g.aff[b])[0] });
      act1({ t: 'meal', id: g.money > 320 ? 'special' : g.money > 170 ? 'hearty' : 'simple' });
      const s: string[] = []; for (let w = 0; w < 4; w++) { let id = plan(g, w, r, s); if (locked(g, act(id))) id = act(id).cat === 'work' ? 'wk_flower' : act(id).cat === 'rest' ? 'rs_walk' : 'st_free'; s.push(id); act1({ t: 'slot', i: w, id }); }
      if (g.slots.some((x) => !x)) throw Error('empty slot ' + s);
      act1({ t: 'start' }); T.months.push(g.money); if (MEALS[g.tx['meal:' + g.m]]?.free) T.support++; retry = 0; continue;
    }
    if (st.k === 'act') { if (st.fb) act1({ t: 'next' }); else if (st.ask) { const q = QMAP.get(st.qs[st.ans.length])!; answered++; act1({ t: 'answer', v: r() < acc ? rightFor(q) : wrongFor(q) }); } else if (g.energy < 6 && st.res.length < st.days.length && act(st.act).cat !== 'rest' && st.days[st.res.length] === 'q' && retry) act1({ t: 'restNow' }); else act1({ t: 'go' }); }
    else if (st.k === 'quiz') { if (st.fb) act1({ t: 'next' }); else { const q = QMAP.get(st.qs[st.i])!; answered++; act1({ t: 'answer', v: r() < acc ? rightFor(q) : wrongFor(q) }); } }
    else if (st.k === 'scene') { const it = st.todo[0]; if (it && 'c' in it) { const open = it.c.map((c, i) => ({ c, i })).filter((x) => offered(g, x.c)), feel = open.find((x) => x.c.on === 'romance'); act1({ t: 'choose', i: feel ? (o.love ? feel.i : 0) : /flag:love /.test(it.c[0].fx) ? (o.love === true ? 0 : 1) : open[Math.floor(r() * open.length)].i }); } else act1({ t: 'next' }); }
    else if (st.k === 'future') act1({ t: 'career', id: st.list.includes(o.wish ?? '') ? o.wish! : st.list[0] ?? 'none' });
    else if (st.k === 'examAsk') act1({ t: 'exam' });
    else if (st.k === 'board') { const want = o.wish ? CAREERS.find((c) => c.id === o.wish)?.feat?.[0] : '', l = contestsIn(g).map((c) => ({ c, a: ability(g, c) + (c.id === want ? 5 : 0) })).sort((a, b) => b.a - a.a); act1({ t: 'enter', id: l[0].a > 0.25 && g.money > 60 ? l[0].c.id : '' }); }
    else if (st.k === 'contestIntro') act1({ t: 'contest', yes: true });
    else if (st.k === 'over') { T.over++; retry++; act1({ t: 'retry' }); }
    else if (st.k === 'recover') { dress(); act1({ t: 'recover', rest: true }); }
    else if (st.k === 'weather') { dress(); act1({ t: 'next' }); }
    else if (st.k === 'report') { T.contests = g.contests.length; T.wins = g.contests.filter((c) => c.rank === 1).length; return { g, answered, steps, stats: T }; }
    else act1({ t: 'next' });
  }
  throw Error('did not finish');
}
export { CAREERS, LIFE, SUBJ };
