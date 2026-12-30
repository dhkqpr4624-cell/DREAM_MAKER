import type { Config, Delta, Expr, Game, Here, Look, NpcId, QAns, SItem, Scene, Step, Year } from '../types/index.ts';
import places from '../data/places.json';
import TUT from '../data/tutorials.json';
import { ACT, BAL, CAREERS, FRIENDS, MEALS, NAME, QMAP, SCENES, SUBJ, act, bank, career, isYear, item, newUnits, npc, sceneById } from './data.ts';
import { add, applyFx } from './StatSystem.ts';
import { prof, refresh } from './ProgressSystem.ts';
import { check, pick, record, reviewDone } from './QuizSystem.ts';
import { dayChance, isLegacy, legacyDays, practise, questionsFor, resolve, simulated, weekCost, weekDays } from './ActivitySystem.ts';
import { START_FITS, SETS, LEGACY_START, fixFit, fixLook } from '../art/look.ts';
import { book, buy, canPay, eat, mealNow, order, payMeal } from './EconomySystem.ts';
import { locked } from './ScheduleSystem.ts';
import { CODE, adultStory, companion, company, dailyLine, encounter, encounterDay, gift, heartTalk, isLove, noted, offered, readyStory, route, talk, whoIsAt } from './RelationshipSystem.ts';
import { beat, random, seasonal, toStep } from './EventSystem.ts';
import { afterContest, afterNo, classTalk, homeTalk, tiredOut } from './StoryRules.ts';
import { almost, choices } from './CareerSystem.ts';
import { DATE_LOCS, dateScene, futureJobs, invitation } from './MeetingSystem.ts';
import MISSION from '../data/missions.json';
import { monthOf, setBegin } from './CalendarSystem.ts';
import { REST_DAY, clothCost } from './ConditionSystem.ts';
import { contest, contestSubj, contestsIn, judge } from './ContestSystem.ts';
import { absent, real, subjects } from './YearSystem.ts';
import { rand } from '../utils/rng.ts';
import { josa } from '../utils/ko.ts';

/** 8: the school year chosen at the start is part of the save; older saves were all year 5. 7: work and exercise are decided by saved numbers instead of questions, music and art are subjects, careers are chosen at graduation, meetings need the player's word, and what has been looked at is remembered. 6: the story of script v3, the planner's draft and the step of a tutorial are kept. 5: energy and stress are spent day by day, with a checkpoint every morning; meals, unlocks, contests and tutorials are part of the save. */
export const VERSION = 8;
export const TUTORIALS = TUT as unknown as Tutorial[];
export interface Tutorial { id: string; title: string; month: number; screen: string; when?: string; after?: string; steps: { t: string; at?: string; /** A second bright place. */ at2?: string; /** 'click': the marked control must be used. 'assign': an activity of `cat` must be put into `week`. */ act?: string; cat?: string; week?: number; e?: Expr }[] }
export interface Place { id: string; name: string; scene: string; desc: string; fx: string; does?: string; adult?: string; review?: boolean; shop?: boolean; career?: boolean; go?: string; eat?: string[]; play?: [number, number, string, string, number][] }
export const PLACES = places as Place[];
export const CONFIG: Config = { months: 24, sem: 'all', off: [], qStudy: 5, qWork: 5, qExam: 2, target: 20, speed: 1, teacherOnly: false, begin: 3, romance: true };

export type Action =
  | { t: 'slot'; i: number; id: string | null } | { t: 'plan'; slots: (string | null)[] } | { t: 'start' } | { t: 'go' } | { t: 'answer'; v: unknown } | { t: 'next' } | { t: 'choose'; i: number }
  | { t: 'exam' } | { t: 'contest'; yes: boolean } | { t: 'outing'; loc: string } | { t: 'talk'; who: NpcId; loc: string } | { t: 'gift'; who: NpcId; id: string; loc: string }
  /** A meeting: asking a friend, answering an invitation, calling it off, and going there. */ | { t: 'ask'; who: NpcId; loc: string } | { t: 'reply'; yes: boolean } | { t: 'cancel' } | { t: 'date'; loc: string }
  /** Something new has been looked at. */ | { t: 'seen'; keys: string[] } | { t: 'career'; id: string } | { t: 'mate'; who: NpcId } | { t: 'buy'; id: string } | { t: 'eat'; id: string } | { t: 'wear'; look: Partial<Look> } | { t: 'place'; id: string; slot: string }
  | { t: 'wish'; id: string } | { t: 'review' } | { t: 'story'; id: string } | { t: 'toast' } | { t: 'chat'; who: string; loc?: string } | { t: 'heart'; who: NpcId; loc: string; yes: boolean } | { t: 'draft'; slots: (string | null)[] | null } | { t: 'told'; id: string } | { t: 'shown' } | { t: 'tutAt'; id: string; i: number } | { t: 'hush' } | { t: 'cfg'; cfg: Partial<Config> }
  | { t: 'enter'; id: string } | { t: 'meal'; id: string } | { t: 'order'; id: string; loc: string } | { t: 'news' } | { t: 'retry' } | { t: 'recover'; rest: boolean } | { t: 'restNow' } | { t: 'tut'; id: string } | { t: 'tutOff'; off: boolean } | { t: 'home' };

export function newGame(p: { name: string; look: Look; bday: number; wish: string; grade?: Year }, cfg: Config, seed = Date.now() | 0): Game {
  const each = <K extends string>(ks: K[], v: number) => Object.fromEntries(ks.map((k) => [k, v])) as Record<K, number>;
  const s = BAL.start, g: Game = {
    v: VERSION, id: Math.abs(seed).toString(36), at: Date.now(), play: 0, rng: seed, name: p.name, look: p.look, bday: p.bday, wish: p.wish, wishLog: [[0, p.wish]], grade: isYear(p.grade) ? p.grade : 5,
    cfg: { ...structuredClone(cfg), begin: cfg.begin ?? 3 }, m: 0, w: 0, ac: each(SUBJ, s.ac), life: each(['body', 'focus', 'social2', 'create', 'duty', 'conf'], s.life), energy: s.energy, stress: s.stress, money: s.money,
    slots: [null, null, null, null], running: false, streak: { cat: '', n: 0 }, step: null, next: [], aff: each(FRIENDS, 0), rival: 0, story: each(FRIENDS, 0), met: [], mate: null,
    promise: null, outings: BAL.outings, talked: [], foods: 0, items: { bed1: 1, desk1: 1, rug1: 1, shelf1: 1 }, room: { bed: 'bed1', desk: 'desk1', rug: 'rug1', shelf: 'shelf1' },
    outfits: [...(SETS.find((x) => x.includes(p.look.outfit)) ?? SETS[0])], flags: [], seen: {}, exp: {}, hist: {}, log: [], acts: [], exams: [], awards: [], memories: [], fair: 0, done: null, toast: [],
    open: [], news: [], meal: 'hearty', tx: {}, ledger: [], contest: '', contests: [], chats: {}, tut: { done: [], off: false }, check: '', overs: 0, trip: null, draft: null, diary: [], read: [], invite: null, date: null, dates: {}, jobs: {},
  };
  if (!g.outfits.includes(g.look.outfit)) g.look = { ...g.look, outfit: g.outfits[0], scheme: 'Default', colors: {} };
  setBegin(g.cfg.begin); refresh(g, true);
  g.read = g.outfits.map((o) => 'fit:' + o);
  g.next = [toStep(sceneById('v3_S01'))]; g.seen.v3_S01 = 1;
  advance(g);
  return g;
}

/** Queues a scene and remembers that it was told. */
const tellNext = (g: Game, s: Scene | null, here?: Here, bg?: string): boolean => { if (!s) return false; g.seen[s.id] = g.m + 1; g.next.push({ ...toStep(s, here), ...(bg ? { bg } : {}) } as Step); return true; };

/** Moves to whatever comes next. Everything waiting is stored in the save, so a refresh resumes at the same point. */
function advance(g: Game) {
  g.step = g.next.shift() ?? null;
  if (g.step || !g.running) return;
  if (g.w < 4) {
    const id = g.slots[g.w]!, a = act(id), forced = a.cat !== 'rest' && (g.energy <= 0 || g.stress >= 100), broke = a.cat === 'rest' && !canPay(g, a), run = forced || broke ? 'rs_home' : id;
    // Unsuitable clothes are pointed out before the first week they would matter, once a month.
    const c = clothCost(g, act(run));
    if (c.lv && g.tx['weather:' + g.m] === undefined) { g.tx['weather:' + g.m] = c.lv; g.step = { k: 'weather', kind: c.kind, lv: c.lv, act: run }; return; }
    g.step = week(g, g.w, run, forced);
    return;
  }
  if (g.w === 4) { g.w = 5; settle(g); monthEnd(g); advance(g); return; }
  // The month is over.
  if (g.m + 1 >= g.cfg.months) { finale(g); return; }
  g.m++; g.w = 0; g.running = false; g.slots = [null, null, null, null];
  g.outings = BAL.outings; g.talked = []; g.foods = 0; g.at = Date.now(); g.toast = g.toast.slice(-2); g.say = null; g.trip = null; g.contest = ''; g.check = ''; g.draft = null;
  for (const k of Object.keys(g.tx)) if (+k.split(':')[1] < g.m - 1) delete g.tx[k];
  if (monthOf(g.m) === g.bday) { applyFx(g, 'stress-20 conf+3 item:cake'); g.toast.push('생일 축하해요! 냉장고에 초콜릿 케이크가 들어 있어요.'); }
  refresh(g);
  // The school board goes up before anything is planned.
  tellNext(g, homeTalk(g));
  g.invite = invitation(g);
  if (contestsIn(g).length) g.next.push({ k: 'board' });
  g.step = g.next.shift() ?? null;
}
const week = (g: Game, w: number, id: string, forced: boolean): Step => { const qs = questionsFor(g, id), a = act(id), c = weekCost(g, id), who = companion(g, a, w), sport = id === 'sf_sport'; return { k: 'act', w, act: id, forced, days: weekDays(a), res: [], ...(simulated(a) ? { roll: Array.from({ length: 5 }, () => rand(g)) } : {}), ...(sport ? { mission: nextMission(g) } : {}), qs, ans: [], ask: false, fb: false, cost: c.cost, from: [g.energy, g.stress], cloth: c.cloth, ...(who ? { who, day: a.cat === 'rest' ? 1 : sport ? 5 : encounterDay(g, w) } : {}) }; };
/** The small exercise of this week: one that has been offered least often. */
function nextMission(g: Game): string { const n = (id: string) => g.seen['ms:' + id] ?? 0, least = Math.min(...MISSION.map((m) => n(m.id))), l = MISSION.filter((m) => n(m.id) === least), m = l[Math.floor(rand(g) * l.length)].id; g.seen['ms:' + m] = n(m) + 1; return m; }
type ActStep = Extract<Step, { k: 'act' }>;
/** The end of one day: its share of the week's energy and stress is spent. Then the body may give out, or a friend may turn up. */
function dayEnd(g: Game, st: ActStep) {
  if (!st.cost) return;
  const i = st.res.length, n = st.days.length, day = st.days[i - 1], part = (v: number) => Math.round((v * i) / n) - Math.round((v * (i - 1)) / n), rest = act(st.act).cat === 'rest';
  if (day === 'r' && !rest) { add(g, 'energy', REST_DAY.energy); add(g, 'stress', REST_DAY.stress); return; }
  add(g, 'energy', part(st.cost[0])); add(g, 'stress', part(st.cost[1]));
  if (!rest && (g.energy <= 0 || g.stress >= 100)) { g.step = { k: 'over', why: g.energy <= 0 ? 'energy' : 'stress', act: st.act }; return; }
  if (st.who && st.day === i) meet(g, st.who as NpcId, { act: st.act, i: i - 1, who: st.who }, st);
}
/** Starts an encounter in the very place the player is in. The week waits behind it, untouched. */
function meet(g: Game, f: NpcId, h: Here, back?: Step): boolean {
  const s = encounter(g, f, h); if (!s) return false;
  noted(g, f, s);
  if (back) { g.next.unshift(back); g.step = toStep(s, h); } else g.next.push(toStep(s, h));
  return true;
}
/** The morning of a day, kept as text so that going back restores everything at once. */
const remember = (g: Game) => { const { check: _c, play: _p, tut: _t, ...x } = g; void _c; void _p; void _t; g.check = JSON.stringify(x); };
/** The end of a month. Everything is applied here, once. There is no screen for it: the numbers are kept for the journal. */
function settle(g: Game) {
  add(g, 'energy', BAL.monthRecover.energy); add(g, 'stress', BAL.monthRecover.stress);
  const cats = new Set(g.slots.map((s) => act(s!).cat === 'self' ? 'work' : act(s!).cat));
  if (cats.size >= 3) add(g, 'duty', BAL.mixBonus.duty * prof(g).life);
  if (g.promise && g.m >= g.promise.due) {
    if (!g.promise.done) { add(g, g.promise.npc, BAL.aff.broken); g.toast.push(`${josa(npc(g.promise.npc).name, '와과')} 한 약속을 지키지 못했어요. 다음에 만나면 이야기해 봐요.`); }
    g.promise = null;
  }
  // An invitation that was never answered simply passes. Only a meeting the player had agreed to can be missed.
  g.invite = null;
  if (g.date && g.m >= g.date.due) { const f = g.date.npc; g.date = null; add(g, f, BAL.aff.broken); if (!g.flags.includes('missed_' + f)) g.flags.push('missed_' + f); g.toast.push(`${josa(npc(f).name, '와과')} 만나기로 한 날을 놓쳤어요. 다음에 만나면 이야기해 봐요.`); }
  g.log.push({ m: g.m, ac: { ...g.ac }, life: { ...g.life }, money: g.money });
}
function monthEnd(g: Game) {
  const last = g.m + 1 >= g.cfg.months, tell = (s: Scene | null) => { if (!s) return false; g.seen[s.id] = g.m + 1; g.next.push(toStep(s)); return true; };
  if (g.contest) g.next.push({ k: 'contestIntro', id: g.contest });
  if ([7, 12].includes(monthOf(g.m))) g.next.push({ k: 'examAsk' });
  let n = 0;
  do { if (!tell(beat(g))) break; n++; } while (last);
  if (last) return;
  if (!n && tell(seasonal(g))) n++;
  if (n < 1) tell(random(g, 'month'));
}
/** The friendship was told to its end: either the whole route or the three older stories. */
export const storyDone = (g: Game, f: NpcId) => g.met.includes(f) && g.aff[f] >= 70 && (g.story[f] >= 3 || g.seen[route(f, 5).id] !== undefined);
function finale(g: Game) {
  g.running = false; g.invite = null; g.date = null; g.toast = [];
  // What the friends became is settled here once and kept.
  g.jobs = futureJobs(g);
  // At most three friends, whoever is loved first. Nobody the player never met.
  const pals = FRIENDS.filter((f) => g.met.includes(f)).sort((a, b) => +isLove(g, b) - +isLove(g, a) || g.aff[b] - g.aff[a]).slice(0, 3);
  const list = ['school_days', ...(g.contests.filter((x) => x.rank <= 3).length > 1 ? ['awards'] : []), ...(reviewDone(g).length === subjects(g.grade).length ? ['review_all'] : []), ...pals.flatMap((f) => ['ep:' + f, ...(isLove(g, f) || storyDone(g, f) ? [f] : [])]), ...(FRIENDS.every((f) => storyDone(g, f)) ? ['reunion'] : [])];
  g.next = [{ k: 'epilogue', list, i: 0 }, { k: 'report' }];
  g.step = { k: 'future', list: choices(g).map((c) => c.id), near: almost(g).slice(0, 6).map((c) => c.id) };
}
function finishQuiz(g: Game, q: Extract<Step, { k: 'quiz' }>) {
  const ok = q.ans.filter((a) => a.ok).length, n = q.ans.length, p = n ? ok / n : 0, d: Delta[] = [], sp = prof(g).ac, lf = prof(g).life;
  const ps = (k: string, v: number) => { const x = add(g, k, v); if (x) d.push(x); };
  if (q.ctx === 'exam') {
    const per: Record<string, [number, number]> = {};
    for (const a of q.ans) { const s = QMAP.get(a.id)!.s; (per[s] ??= [0, 0])[1]++; if (a.ok) { per[s][0]++; ps(s, BAL.perCorrect * a.w * sp); } }
    const r = BAL.exam.find((e) => p >= e.min)!;
    { const x = book(g, 'exam', r.money); if (x) d.push(x); } ps('conf', r.conf * lf);
    g.exams.push({ m: g.m, ok, n });
    if (r.rank === '최우수') g.awards.push({ m: g.m, t: '종합 평가 최우수상' });
    g.step = { k: 'examResult', ok, n, per, d, rank: r.rank };
    return;
  }
  if (q.ctx === 'contest') {
    if (!q.contest) { advance(g); return; }
    const r = judge(g, q.contest, p), name = r.c.name, mate = r.table.find((x) => x.id)?.id;
    for (const a of q.ans) if (a.ok) ps(QMAP.get(a.id)!.s, BAL.perCorrect * a.w * sp);
    { const x = book(g, 'prize', r.prize.money); if (x) d.push(x); } ps('conf', r.prize.conf * lf); ps('energy', r.c.energy); if (mate) ps(mate, BAL.aff.together * prof(g).rel); if (mate === 'siwoo') ps('rival', r.rank === 1 ? 12 : 4);
    g.contests.push({ m: g.m, id: q.contest, rank: r.rank, score: r.score }); g.exp.contest = (g.exp.contest ?? 0) + 1;
    if (r.rank <= 3) { g.awards.push({ m: g.m, t: `${name} ${r.prize.t}` }); g.exp.award = (g.exp.award ?? 0) + 1; }
    g.contest = ''; g.step = { k: 'contestResult', id: q.contest, ok, n, d, ability: r.ability, score: r.score, rank: r.rank, prize: r.prize.t, table: r.table, ...(mate ? { friend: mate } : {}) };
    return;
  }
  for (const a of q.ans) if (a.ok && a.w === 1) ps(QMAP.get(a.id)!.s, BAL.perCorrect * sp);
  if (q.ctx === 'review') { g.toast.push(`오답 복습 완료! ${n}문제 중 ${ok}문제를 해결했어요.`); advance(g); return; }
  g.step = { k: 'scene', id: q.scene!, bg: sceneById(q.scene!).bg, fx: d, todo: [...(p >= 0.5 ? q.ok! : q.ng!), ...q.rest!], ...(q.here ? { here: q.here } : {}) };
}
function finishWeek(g: Game, st: Extract<Step, { k: 'act' }>) {
  const { w, act: id, ans } = st, r = resolve(g, w, id, ans, ans.map((a) => a.w), st.forced, st.days, st.res, st.cost ? { from: st.from!, who: st.who, cloth: st.cloth } : undefined);
  g.check = '';
  g.w = w + 1;
  g.step = { k: 'result', r };
  if (tiredOut(g) && g.seen.v3_S06 === undefined) tellNext(g, sceneById('v3_S06'));
  else if (act(id).scene === 'classroom' && tellNext(g, classTalk(g), { act: id, i: 0, who: 'jihyun' })) { /* the teacher asks again */ }
  else if (g.w < 4) { const e = random(g, 'week', { act: id }); if (e) { g.seen[e.id] = g.m + 1; g.next.push(toStep(e, { act: id, i: 0, who: '' })); } }
}
function sceneEnd(g: Game, st: Extract<Step, { k: 'scene' }>) {
  const s = sceneById(st.id);
  if (['main', 'story', 'season', 'meet', 'heart', 'route', 'home', 'stage', 'date'].includes(s.kind) && !/^v3_S0[156]/.test(s.id)) g.memories.push({ m: g.m, id: s.id, t: st.name ?? s.title, bg: st.here ? sceneBg(st.here) : st.bg });
  // Meeting somebody and knowing them is one change, saved in one piece.
  if (s.kind === 'meet' && s.of && !g.met.includes(s.of)) { g.met.push(s.of); refresh(g); g.step = { k: 'friend', who: s.of, bg: st.bg, ...(st.here ? { here: st.here } : {}) }; return; }
  if (s.id.startsWith('v3_D02_') && st.here?.loc) { const w = g.flags.includes('with'); g.flags = g.flags.filter((x) => x !== 'with'); advance(g); stay(g, st.here.loc, w ? (s.of as NpcId) : undefined); return; }
  advance(g);
}
const sceneBg = (h: Here) => (h.act ? act(h.act).scene : PLACES.find((p) => p.id === h.loc)!.scene);
/** One outing is spent on this place, however long the visit is. */
function spend(g: Game, loc: string): boolean {
  if (g.talked.includes('@' + loc)) return true;
  if (g.outings <= 0) { g.toast.push('이번 달 외출 기회를 모두 썼어요.'); return false; }
  g.outings--; g.talked.push('@' + loc);
  g.exp['visit_' + loc] = (g.exp['visit_' + loc] ?? 0) + 1; refresh(g);
  return true;
}
/** Time spent at a place: the change is decided here once; the screen shows the time passing, then this result. */
function stay(g: Game, loc: string, mate?: NpcId) {
  if (g.talked.includes('!' + loc) || !spend(g, loc)) return; g.talked.push('!' + loc);
  const p = PLACES.find((x) => x.id === loc)!; g.trip = { loc, d: applyFx(g, p.fx), show: true }; refresh(g);
  if (mate) { tellNext(g, sceneById('v3_D02after_' + mate), { loc, who: mate }); return; }
  const f = whoIsAt(g, loc).find((x) => !g.met.includes(x)); if (f && meet(g, f, { loc, who: f })) return;
  if (p.scene === 'classroom' && tellNext(g, classTalk(g), { loc, who: 'jihyun' })) return;
  const e = random(g, 'out', { scene: p.scene }); if (e) tellNext(g, e, { loc, who: '' });
}
const quiz = (ctx: 'exam' | 'contest' | 'scene' | 'review', qs: string[], title: string, more: object = {}): Step => ({ k: 'quiz', ctx, qs, i: 0, ans: [], fb: false, title, ...more });
export const wrongIds = (g: Game) => Object.entries(g.hist).filter(([id, h]) => !h.last && QMAP.get(id)?.g === g.grade && !QMAP.get(id)!.old).sort((a, b) => a[1].t - b[1].t).map(([id]) => id);

/** Every change to a game goes through here: old state in, new state out. */
export function reduce(old: Game, a: Action): Game {
  const g = structuredClone(old), st = g.step; setBegin(g.cfg.begin);
  if (a.t === 'toast') { g.toast = []; return g; }
  if (a.t === 'hush') { g.say = null; return g; }
  if (a.t === 'cfg') { g.cfg = { ...g.cfg, ...a.cfg, months: g.cfg.months, begin: g.cfg.begin }; return g; }
  if (a.t === 'tut') { if (!g.tut.done.includes(a.id)) g.tut.done.push(a.id); delete g.tut.at; return g; }
  if (a.t === 'tutAt') { g.tut.at = { id: a.id, i: a.i }; return g; }
  if (a.t === 'told') { g.seen[a.id] ??= g.m + 1; return g; }
  if (a.t === 'shown') { if (g.trip) delete g.trip.show; return g; }
  if (a.t === 'seen') { for (const k of a.keys) if (!g.read.includes(k)) g.read.push(k); return g; }
  if (a.t === 'tutOff') { g.tut.off = a.off; return g; }
  if (a.t === 'home') { g.trip = null; return g; }
  if (st) {
    // While recovering, or when the weather has turned, the player may still change clothes, eat and re-plan the weeks to come.
    if (st.k === 'recover' || st.k === 'weather') {
      if (a.t === 'wear') { const n = fixLook({ ...g.look, ...a.look }); if (g.outfits.includes(n.outfit)) { g.look = n; const w = g.next.find((x): x is ActStep => x.k === 'act'); if (w?.cost) { const i = w.res.length, k = weekCost(g, w.act), left = (n0: number, now: number) => Math.round((n0 * i + now * (5 - i)) / 5); w.cost = [left(w.cost[0], k.cost[0]), left(w.cost[1], k.cost[1])]; w.cloth = k.cloth; } } }
      else if (a.t === 'eat') g.toast.push(eat(g, a.id));
      else if (a.t === 'slot' && a.id && a.i > g.w && !locked(g, act(a.id))) g.slots[a.i] = a.id;
      else if (a.t === 'recover') { const w = g.next[0]; if (a.rest && w?.k === 'act') { w.days = w.days.slice(0, w.res.length) + 'r'.repeat(5 - w.res.length); w.who = undefined; } advance(g); }
      else if (a.t === 'next' && st.k === 'weather') advance(g);
      return g;
    }
    if (st.k === 'over') {
      // Back to this morning. Everything is taken from the checkpoint, so nothing is paid, earned or lost twice.
      if (a.t === 'retry') { const x = JSON.parse(g.check) as Game; Object.assign(x, { check: '', play: g.play, tut: g.tut, overs: g.overs + 1 }); x.next.unshift(x.step!); x.step = { k: 'recover' }; return x; }
      return g;
    }
    if (st.k === 'board') { if (a.t === 'enter') { g.contest = contestsIn(g).some((c) => c.id === a.id) ? a.id : ''; g.tx['board:' + g.m] = 1; if (!g.contest) tellNext(g, afterNo(g)); advance(g); } return g; }
    if (st.k === 'act') {
      // The only way past a question is an answer. Each day is decided once, here, and saved at once. The screen only plays it back.
      const i = st.res.length, day = st.days[i];
      if (a.t === 'go' && !st.ask && !st.fb) { if (i >= st.days.length) finishWeek(g, st); else if (day === 'w') { remember(g); st.res.push(st.roll![i] < dayChance(g, act(st.act)) ? 1 : 0); st.fb = true; } else if (day === 'q') { if (st.cost) remember(g); st.ask = true; } else if (day === 'r' && st.cost) { st.res.push(act(st.act).cat === 'rest' ? 1 : 2); dayEnd(g, st); } else st.res.push(day === 'r' ? 1 : practise(g, st.act)); }
      else if (a.t === 'answer' && st.ask && !st.fb) { const q = QMAP.get(st.qs[st.ans.length])!, ok = check(q, a.v), w = record(g, q.id, ok, a.v); st.ans.push({ id: q.id, ok, v: a.v, w }); st.res.push(ok ? 1 : 0); st.ask = false; st.fb = true; }
      else if (a.t === 'next' && st.fb) { st.fb = false; dayEnd(g, st); }
      else if (a.t === 'restNow' && st.cost && !st.ask && !st.fb && act(st.act).cat !== 'rest' && i < 5) { st.days = st.days.slice(0, i) + 'r'.repeat(5 - i); st.who = undefined; }
    } else if (st.k === 'quiz') {
      if (a.t === 'answer' && !st.fb) {
        const q = QMAP.get(st.qs[st.i])!, ok = check(q, a.v), fresh = !(g.hist[q.id]?.ok), w = record(g, q.id, ok, a.v);
        st.ans.push({ id: q.id, ok, v: a.v, w: st.ctx === 'review' ? (ok && fresh ? 1 : 0) : w }); st.fb = true;
      } else if (a.t === 'next' && st.fb) { if (st.i + 1 < st.qs.length) { st.i++; st.fb = false; } else finishQuiz(g, st); }
    } else if (st.k === 'scene') {
      const it: SItem | undefined = st.todo[0];
      if (a.t === 'choose' && it && 'c' in it && it.c[a.i] && offered(g, it.c[a.i])) {
        const c = it.c[a.i]; if (sceneById(st.id).log && !g.diary.some((d) => d.id === st.id)) g.diary.push({ m: g.m, id: st.id, a: c.t.replace(/[“”]/g, '') }); st.todo.shift(); st.fx = applyFx(g, c.fx); st.todo.unshift(...c.s); drain(g, st);
      } else if (a.t === 'next' && !(it && 'c' in it)) { st.todo.shift(); st.fx = []; drain(g, st); }
    } else if (st.k === 'examAsk' && a.t === 'exam') {
      const n = g.cfg.qExam, qs = subjects(g.grade).flatMap((s) => pick(g, s, n));
      g.step = quiz('exam', qs, '종합 평가');
    } else if (st.k === 'contestIntro' && a.t === 'contest') {
      const c = contest(st.id), cs = contestSubj(g, c), qs: string[] = []; for (let i = 0; i < 5; i++) qs.push(...pick(g, cs[i % cs.length], 1, qs));
      if (a.yes) g.step = quiz('contest', qs, c.name, { contest: c.id }); else { g.contest = ''; advance(g); }
    } else if (st.k === 'future') { if (a.t === 'career' && (a.id === 'none' || st.list.includes(a.id))) { g.done = a.id; g.step = { k: 'ending', career: a.id }; }
    } else if (st.k === 'epilogue' && a.t === 'next') { if (st.i + 1 < st.list.length) st.i++; else advance(g); }
    else if (a.t === 'next' && st.k === 'contestResult') { const s = afterContest(g, st.rank), rest = g.next; g.next = []; tellNext(g, s, undefined, contest(st.id).bg); g.next.push(...rest); advance(g); }
    else if (a.t === 'next' && ['result', 'friend', 'examResult', 'ending'].includes(st.k)) advance(g);
    return g;
  }
  if (g.done || g.running) return g;
  switch (a.t) {
    case 'chat': {
      const s = a.loc && PLACES.find((p) => p.id === a.loc)?.adult === a.who ? (g.exp['talk_' + a.who] = (g.exp['talk_' + a.who] ?? 0) + 1, adultStory(g, a.who)) : null;
      if (s) { g.chats[a.who] = g.m; tellNext(g, s, { loc: a.loc, who: a.who }); advance(g); } else chat(g, a.who); break;
    }
    // Only the player ever brings this up again, and nothing is lost by it.
    case 'heart': if (whoIsAt(g, a.loc).includes(a.who) && tellNext(g, heartTalk(g, a.who, a.yes), { loc: a.loc, who: a.who })) advance(g); break;
    case 'draft': g.draft = a.slots && a.slots.length === 4 ? a.slots.map((s) => (s && ACT.some((x) => x.id === s) && !locked(g, act(s)) ? s : null)) : null; break;
    case 'slot': if (!a.id || !locked(g, act(a.id))) g.slots[a.i] = a.id; break;
    case 'plan': if (a.slots.length === 4 && a.slots.every((s) => !s || (ACT.some((x) => x.id === s) && !locked(g, act(s))))) { g.slots = [...a.slots]; g.draft = null; } break;
    case 'start': if (g.slots.every((s) => s && ACT.some((x) => x.id === s))) {
      const fee = g.contest ? contest(g.contest).fee : 0, key = 'fee:' + g.m;
      if (g.contest && g.tx[key] === undefined) { if (g.money < fee) { g.toast.push('참가비가 모자라 이번 대회는 쉬어 가요.'); g.contest = ''; } else { g.tx[key] = fee; if (fee) book(g, 'fee', -fee); } }
      payMeal(g);
      g.running = true; g.draft = null; g.w = 0; g.toast = []; g.say = null; advance(g); } break;
    // A friend who is there may ask to come along first. Nothing is spent until that is answered.
    case 'outing': {
      const p = PLACES.find((x) => x.id === a.loc); if (!p || g.talked.includes('!' + a.loc)) break;
      const s = p.does && g.date?.loc !== a.loc && !g.talked.includes('?' + a.loc) && (g.outings > 0 || g.talked.includes('@' + a.loc)) ? company(g, a.loc) : null;
      if (s) { g.talked.push('?' + a.loc, s.of + '@' + a.loc); tellNext(g, s, { loc: a.loc, who: s.of! }); advance(g); } else stay(g, a.loc);
      break;
    }
    case 'enter': if (contestsIn(g).length) g.contest = contestsIn(g).some((c) => c.id === a.id) ? a.id : ''; break;
    case 'meal': if (MEALS.some((m) => m.id === a.id && !m.free) && g.tx['meal:' + g.m] === undefined) { g.meal = a.id; g.tx['pick:' + g.m] = 1; } break;
    case 'order': { if (!PLACES.find((p) => p.id === a.loc)?.eat?.includes(a.id) || !spend(g, a.loc)) break; const e = [g.energy, g.stress], bad = order(g, a.id); if (bad) g.toast.push(bad); else g.trip = { loc: a.loc, eat: a.id, d: [{ k: 'money', v: -item(a.id).price }, { k: 'energy', v: Math.round(g.energy - e[0]) }, { k: 'stress', v: Math.round(g.stress - e[1]) }].filter((x) => x.v) }; break; }
    case 'news': g.news.shift(); break;
    case 'date': {
      // Meeting where and with whom it was agreed. The agreement is used up as the scene begins, so it can never be rewarded twice.
      if (g.date && g.date.loc === a.loc) {
        if (!mayMeet(g)) { g.toast.push('이번 달에는 이미 만났어요. 다음 달에 만나요.'); break; }
        if (!spend(g, a.loc)) break; g.tx['date:' + g.m] = 1; const f = g.date.npc; g.date = null; g.talked.push(f, f + '@' + a.loc, '?' + a.loc); g.step = dateScene(g, f, a.loc); g.dates[f] = (g.dates[f] ?? 0) + 1; }
      break;
    }
    case 'talk': {
      if (g.talked.includes(a.who) || !whoIsAt(g, a.loc).includes(a.who) || !spend(g, a.loc)) break;
      g.talked.push(a.who, a.who + '@' + a.loc); if (!g.met.includes(a.who)) { meet(g, a.who, { loc: a.loc, who: a.who }); advance(g); break; }
      const d = talk(g, a.who); if (d) g.toast.push(`${NAME[a.who]} +${d.v}`);
      if (meet(g, a.who, { loc: a.loc, who: a.who })) advance(g); else chat(g, a.who);
      break;
    }
    case 'story': if (g.next.length) advance(g); break;
    case 'gift': {
      if (!g.items[a.id] || g.talked.includes('g' + a.who) || !spend(g, a.loc)) break;
      g.talked.push('g' + a.who, ...(g.talked.some((t) => t.startsWith(a.who + '@')) ? [] : [a.who + '@' + a.loc])); const r = gift(g, a.who, a.id);
      g.toast.push(`${r.love ? '정말 좋아하는 선물이에요! ' : ''}${NAME[a.who]} +${r.d?.v ?? 0}`);
      break;
    }
    case 'ask': if (g.met.includes(a.who) && DATE_LOCS.includes(a.loc)) {
      if (g.date) { g.toast.push('이미 정한 약속이 있어요. 하나씩 지켜 봐요.'); break; }
      if (!mayMeet(g) && g.m + 1 >= g.cfg.months) { g.toast.push('이번 달에는 이미 만났어요.'); break; }
      if (g.invite?.npc === a.who) g.invite = null;
      agree(g, a.who, a.loc);
    } break;
    case 'reply': if (g.invite) { const v = g.invite; if (!a.yes) { g.invite = null; g.toast.push(`${npc(v.npc).name}에게 다음에 보자고 했어요. 괜찮다고 해요.`); } else if (g.date) g.toast.push('이미 정한 약속이 있어요. 그 약속을 먼저 지켜 봐요.'); else { g.invite = null; agree(g, v.npc, v.loc); } } break;
    case 'cancel': if (g.date) { g.toast.push(`${npc(g.date.npc).name}에게 미리 사정을 말하고 약속을 취소했어요.`); g.date = null; } break;
    case 'mate': g.mate = a.who; break;
    case 'buy': g.toast.push(buy(g, a.id)); if (item(a.id).outfit && !g.read.includes('fit:' + item(a.id).outfit)) g.read.push('fit:' + item(a.id).outfit); refresh(g); break;
    case 'eat': g.toast.push(eat(g, a.id)); break;
    case 'wear': { const n = fixLook({ ...g.look, ...a.look }); if (g.outfits.includes(n.outfit)) g.look = n; break; }
    case 'place': if (!a.id) delete g.room[a.slot]; else if (g.items[a.id] && item(a.id).slot === a.slot) g.room[a.slot] = a.id; break;
    case 'wish': if (a.id === '' || CAREERS.some((c) => c.id === a.id)) { g.wish = a.id; g.wishLog.push([g.m, a.id]); g.toast.push(a.id ? `희망 직업을 ${career(a.id).name}(으)로 정했어요.` : '희망 직업을 천천히 정하기로 했어요.'); } break;
    case 'review': { const qs = wrongIds(g).slice(0, 5); if (qs.length) g.step = quiz('review', qs, '오답 복습'); break; }
  }
  return g;
}
/** One appointment is kept in a month, so that meeting again and again at one place is no shortcut. */
export const mayMeet = (g: Game) => g.tx['date:' + g.m] === undefined;
/** Both have agreed on a place. There is this month and the next to go there. */
function agree(g: Game, f: NpcId, loc: string) { g.date = { npc: f, loc, due: Math.min(g.m + 1, g.cfg.months - 1) }; g.toast.push(`${josa(npc(f).name, '와과')} 약속했어요: ${PLACES.find((p) => p.id === loc)!.name}`); }
const chat = (g: Game, who: string) => { const l = dailyLine(g, who); g.say = { who, e: l.e as Expr, t: l.t }; };
/** Runs silent items (effects, background changes, quizzes) until something must be shown. */
function drain(g: Game, st: Extract<Step, { k: 'scene' }>) {
  for (;;) {
    const it = st.todo[0];
    if (!it) { sceneEnd(g, st); return; }
    if ('if' in it) { st.todo.shift(); st.todo.unshift(...((it.if === '@friends' ? g.met.length > 0 : g.flags.includes(it.if)) ? it.s : it.e)); }
    else if ('fx' in it) { st.fx.push(...applyFx(g, it.fx)); st.todo.shift(); }
    else if ('bg' in it) { st.bg = it.bg; st.todo.shift(); }
    else if ('q' in it) {
      const [s, n] = it.q, qs: string[] = [];
      if (s === 'all') for (let i = 0; i < n; i++) { const l = subjects(g.grade); qs.push(...pick(g, l[i % l.length], 1, qs)); } else qs.push(...pick(g, real(g, s) as typeof SUBJ[number], n));
      g.step = quiz('scene', qs, sceneById(st.id).title, { scene: st.id, ok: it.ok, ng: it.ng, rest: st.todo.slice(1), ...(st.here ? { here: st.here } : {}) });
      return;
    } else return;
  }
}
/** Repairs a loaded game: missing fields, or questions that no longer exist in the bank. */
export function heal(raw: Game): Game {
  const was = raw.v ?? 1, old5 = was < 5, begin = old5 ? 1 : raw.cfg?.begin ?? 3;
  const own = ((raw.outfits ?? []) as unknown[]).map(fixFit), g = { ...raw, look: fixLook(raw.look), outfits: [...new Set([...(old5 ? LEGACY_START : []), ...own, ...(old5 ? [fixLook(raw.look).outfit] : [])])] };
  const base = newGame({ name: g.name ?? '하늘', look: g.look, bday: g.bday ?? 3, wish: g.wish ?? '', grade: raw.grade }, { ...CONFIG, ...g.cfg, begin }, 1);
  const x = { ...base, ...{ step: null, next: [] }, ...g, cfg: { ...CONFIG, ...(old5 ? { months: 36 } : {}), ...g.cfg, begin }, v: VERSION } as Game;
  if (!isYear(x.grade)) x.grade = 5;
  const own1 = bank(x.grade), known = (id: string, i: number) => (QMAP.get(id)?.g === x.grade ? id : own1[(i * 37) % own1.length].id);
  if (!x.outfits.length) x.outfits = [...base.outfits]; if (!x.outfits.includes(x.look.outfit)) x.look = { ...x.look, outfit: x.outfits[0], scheme: 'Default', colors: {} };
  setBegin(begin);
  if (was < 6) toRoutes(x);
  if (old5) migrate5(x); if (was < 6) migrate6(x); if (was < 7) migrate7(x, raw);
  for (const s of [x.step, ...x.next]) if (s?.k === 'quiz') s.qs = s.qs.map(known);
  // Version 2 kept a week's quiz as a step of its own. The same questions and answers continue inside the new week.
  const old = x.step as unknown as { k: string; ctx?: string; qs: string[]; ans: QAns[]; fb: boolean; w: number; act: string; forced: boolean; days?: string } | null;
  if (old?.k === 'quiz' && old.ctx === 'act') { const days = legacyDays(act(old.act).cat, old.qs.length), res: number[] = []; let n = 0; for (const d of days) { if (d === 'q') { if (n >= old.ans.length) break; res.push(old.ans[n++].ok ? 1 : 0); } else if (n < old.ans.length || !old.ans.length) res.push(1); else break; } x.step = { k: 'act', w: old.w, act: old.act, forced: old.forced, days, res, qs: old.qs, ans: old.ans, ask: false, fb: false }; }
  else if (old?.k === 'act' && !old.days) x.step = week(x, old.w, old.act, old.forced);
  // Version 3 weeks had seven attempts. One already begun is finished as it was, so answers and rewards stay as they are; one not begun, and any rest, becomes a new week.
  if (x.step?.k === 'act' && isLegacy(x.step.days)) { const s = x.step; if (act(s.act).cat === 'rest') { s.days = 'r'; s.res = s.res.length ? [1] : []; } else if (!s.res.length && !s.ask && !s.fb) x.step = week(x, s.w, s.act, s.forced); }
  if (x.step?.k === 'act') x.step.qs = x.step.qs.map(known);
  if (x.step?.k === 'result' && !x.step.r.days) { x.step.r.days = ''; x.step.r.res = []; }
  return x;
}

/** Version 4 and older. Nothing earned is taken away and no past month is charged; only what no longer exists in the story is set aside. */
function migrate5(x: Game) {
  const gone = (s: Step | null) => !!s && ((s.k === 'scene' && !sceneById(s.id)) || (s.k === 'quiz' && ((s.ctx === 'scene' && !sceneById(s.scene ?? '')) || s.ctx === 'contest')) || ['contestAsk', 'contestResult'].includes(s.k as string));
  // Activities that were open under the old rule stay open, without a notice.
  x.open = ACT.filter((a) => !absent(x, a) && Object.entries(a.old ?? {}).every(([k, v]) => ((x.ac as Record<string, number>)[k] ?? (x.life as Record<string, number>)[k] ?? 0) >= v)).map((a) => a.id); refresh(x, true); x.news = [];
  // School-life scenes that belong to the time already lived are marked as told, so they do not arrive all at once.
  for (const s of SCENES) if (s.kind === 'main' && +(s.when?.match(/p=(\d+)/)?.[1] ?? 0) < (x.m / x.cfg.months) * 100) x.seen[s.id] ??= Math.max(1, x.m);
  x.fair = 0; x.memories = x.memories.map((m) => ({ ...m, t: m.t.replace(/드림 프로젝트|미래 박람회/g, '학교 이야기') }));
  // A month that is already running was never offered a meal plan, so it is marked as settled.
  if (x.running || x.w > 0) x.tx['meal:' + x.m] = -1; x.tx['board:' + x.m] = 1;
  x.tut = { done: TUTORIALS.map((t) => t.id), off: false };
  if (x.done) { for (const s of [x.step, ...x.next]) if (s?.k === 'epilogue') { s.list = s.list.map((id) => (id.startsWith('fair_') ? 'school_days' : id)); } return; }
  x.next = x.next.filter((s) => !gone(s)); if (gone(x.step)) advance(x);
}

/** A save that stands in a scene of the old story: a first meeting begins again in its new words; anything else that is gone is passed over. */
function toRoutes(x: Game) {
  const f = (s: Step | null): Step | null => { if (s?.k !== 'scene' || !s.id.startsWith('meet_')) return s; const n = s.id.slice(5) as NpcId; return FRIENDS.includes(n) && !x.met.includes(n) ? toStep(route(n, 1), s.here) : s; };
  x.step = f(x.step); x.next = x.next.map((s) => f(s)!);
}
/** Version 5 and older. Friendships, feelings and everything earned stay. Of the new story only what truly happened already counts as told: having met, and having answered a confession. */
function migrate6(x: Game) {
  const on = (k: string) => x.flags.includes(k);
  for (const f of FRIENDS) if (x.met.includes(f)) {
    x.seen[route(f, 1).id] ??= x.seen['meet_' + f] ?? 1;
    if (x.seen['he_' + f] !== undefined || on('love_' + f) || on('pal_' + f)) { x.seen[route(f, 5).id] ??= x.seen['he_' + f] ?? 1; if (x.seen['da_' + f] !== undefined) x.seen['v3_D05_' + f] ??= x.seen['da_' + f]; }
  } else delete x.seen['v3_' + CODE[f] + '01'];
  x.seen.v3_S01 ??= 1; if (x.acts.length || x.m > 0) x.seen.v3_S02 ??= 1; if (x.m > 2) x.seen.v3_S03 ??= 1; if (x.contests.length) x.seen[x.contests[0].rank <= 3 ? 'v3_S04win' : 'v3_S04try'] ??= 1; else if (x.m > 2) x.seen.v3_S04pass ??= 1; if (x.seen.rest_talk !== undefined) x.seen.v3_S06 ??= x.seen.rest_talk;
  if (x.seen.last_day !== undefined) x.seen.v3_S09 ??= x.seen.last_day;
  const gone = (s: Step | null) => !!s && ((s.k as string) === 'settle' || (s.k === 'scene' && !sceneById(s.id)) || (s.k === 'quiz' && s.ctx === 'scene' && !sceneById(s.scene ?? '')));
  x.next = x.next.filter((s) => !gone(s)); if (gone(x.step)) advance(x);
}
/** Version 6 and older. Music and art begin with what the practice of the past is worth; a week of questions already begun is finished with questions; experience is asked for only in proportion to the time left; nothing old is marked as new. */
function migrate7(x: Game, raw: Game) {
  const f = prof(x).ac, first = (k: 'music' | 'art') => Math.round(BAL.start.ac + Math.min(40, x.exp['self_' + k] ?? 0) * 4 * f);
  for (const k of ['music', 'art'] as const) { const v = first(k); if (!(raw.ac && k in raw.ac)) x.ac[k] = v; x.log = x.log.map((l, i, a) => ({ ...l, ac: { ...l.ac, [k]: l.ac[k] ?? Math.round(BAL.start.ac + ((v - BAL.start.ac) * (i + 1)) / a.length) } })); }
  x.cfg.off = newUnits(x.cfg.off);
  if (!x.done && (x.m > 0 || x.acts.length)) x.from7 = x.m;
  for (const id of ['st_music', 'st_art']) if (!x.open.includes(id)) x.open.push(id);
  if (x.check) { try { x.check = JSON.stringify({ ...heal(JSON.parse(x.check)), check: '' }); } catch { x.check = ''; } }
  const s = x.step; if (s?.k === 'act' && s.days === 'qqqqq' && simulated(act(s.act)) && !s.res.length && !s.ask && !s.fb) x.step = week(x, s.w, s.act, s.forced);
  x.read = [...new Set([...x.read, ...news(x)])];
}
/** The keys of everything that could carry a "new" mark now. A mark is shown while its key is not in `read`. */
export function news(g: Game): string[] {
  return [...g.met.map((f) => 'met:' + f), ...g.met.flatMap((f) => { const s = readyStory(g, f as NpcId); return s ? [`story:${f}:${s.id}`] : []; }), ...choices(g).map((c) => 'ready:' + c.id), ...g.memories.map((m) => `mem:${m.m}:${m.id}`), ...g.diary.map((d) => 'diary:' + d.id), ...g.awards.map((a) => `award:${a.m}:${a.t}`), ...g.outfits.map((o) => 'fit:' + o), ...(g.invite ? [`invite:${g.m}:${g.invite.npc}`] : []), ...(g.date ? [`date:${g.date.due}:${g.date.npc}:${g.date.loc}`] : [])];
}
export const fresh = (g: Game, pre: string) => news(g).filter((k) => (k === pre || k.startsWith(pre + ':')) && !g.read.includes(k));
