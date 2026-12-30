// node scripts/playtime.mjs : how long a person would need for a whole game.
// An automatic player decides what happens (which weeks, questions, scenes, trips). Its own speed is ignored: every step is
// priced with the game's real animation lengths and with the time a person needs to read, think and press. The human numbers
// are assumptions, not measurements of children; change them here if a class has been timed.
import { engine } from '../tests/browser/lib.mjs';
const { play, targeted, PLANS, CAREERS, QMAP, act } = await engine();
/** read: letters a second without spaces. speed: the game's ×1/×2/×4 button. skip: share of weeks jumped with 건너뛰기.
    think: seconds before answering. why: share of explanations read. plan: a month's schedule. look: panels opened in a month. */
const WHO = {
  brisk: { read: 11, speed: 4, skip: 0.5, think: { choice: 2.5, short: 7, number: 11, match: 9, order: 8 }, why: 0.3, tap: 0.5, plan: 18, meal: 3, look: 5, trip: 9, shop: 15, result: 2.5, mission: 0, guide: 60, make: 60 },
  usual: { read: 7.5, speed: 2, skip: 0.25, think: { choice: 4, short: 10, number: 18, match: 13, order: 12 }, why: 0.6, tap: 0.7, plan: 35, meal: 6, look: 15, trip: 15, shop: 30, result: 4, mission: 0.5, guide: 180, make: 150 },
  careful: { read: 5, speed: 1, skip: 0.05, think: { choice: 6, short: 14, number: 28, match: 18, order: 17 }, why: 0.9, tap: 1, plan: 60, meal: 10, look: 35, trip: 25, shop: 50, result: 7, mission: 1, guide: 300, make: 300 },
};
const len = (s) => String(s ?? '').replace(/\s|\{[^}]*\}/g, '').length;
/** Seconds one step takes, by what was on the screen before it. */
function price(H, b, g, add) {
  const st = b.step, read = (t) => len(t) / H.read + H.tap, wk = (k) => (st.k === 'act' ? act(st.act).cat : k), week = `${b.m}-${st?.w}`, jump = ((b.m * 4 + (st?.w ?? 0)) * 37) % 100 < H.skip * 100, anim = (ms) => (jump ? 0 : ms / 1000 / H.speed);
  if (!st) return;
  if (st.k === 'act') {
    const days = st.days.length, day = st.res.length, rest = act(st.act).cat === 'rest';
    if (st.ask) { const q = QMAP.get(st.qs[st.ans.length]); add('quiz', len(q.q + (q.c ?? []).join('')) / H.read + H.think[q.t] + H.tap); return; }
    if (st.fb && !st.roll) { const q = QMAP.get(st.ans.at(-1).id); add('quiz', 0.6 + (len(q.e) / H.read) * H.why + H.tap); add(wk(), anim(950)); return; }
    if (st.mission) { if (day === 0 && !st.fb) add('exercise', H.mission ? H.mission * (14 + 2.2 + 1.5 + 60 / H.read) + (1 - H.mission) * 5 : 4); return; }
    if (st.fb) { add(wk(), anim(1250)); return; }
    add(wk(), day === 0 ? anim(2100 + (rest ? 2600 : 1900)) : day >= days ? anim(rest ? 1800 : 300) : anim(1400)); void week; return;
  }
  if (st.k === 'quiz') { if (st.fb) { const q = QMAP.get(st.qs[st.i]); add('exam', 0.6 + (len(q.e) / H.read) * H.why + H.tap); } else { const q = QMAP.get(st.qs[st.i]); add('exam', len(q.q + (q.c ?? []).join('')) / H.read + H.think[q.t] + H.tap); } return; }
  if (st.k === 'scene') { const it = st.todo[0], to = /^date_/.test(st.id) ? 'meeting' : 'story'; if (it && 'l' in it) add(to, read(it.l[2])); else if (it && 'c' in it) add(to, len(it.c.map((c) => c.t).join('')) / H.read + 2 + H.tap); else add(to, 0.8); return; }
  if (st.k === 'result') { add('results', H.result); return; }
  if (['board', 'contestIntro', 'contestResult'].includes(st.k)) { add('contest', 3 + 60 / H.read); return; }
  if (['weather', 'over', 'recover', 'friend', 'examAsk', 'examResult'].includes(st.k)) { add('results', 2 + 50 / H.read); return; }
  if (st.k === 'future') { add('ending', 10 + 250 / H.read); return; }
  if (['ending', 'epilogue'].includes(st.k)) { add('ending', 4 + 160 / H.read); return; }
  add('results', H.tap + 1); void g;
}
function run(who, months, plan, o) {
  const H = WHO[who], T = {}, add = (k, s) => { T[k] = (T[k] ?? 0) + s; }; let b = null;
  add('start', H.make); add('guides', H.guide);
  const r = play(plan, 0.7, o.seed, { months, social: o.social, wish: o.wish, onStep: (g) => {
    if (b) { if (b.step) price(H, b, g, add); if (g.outings < b.outings) add('outing', H.trip); if (g.outfits.length > b.outfits.length || g.ledger.length > b.ledger.length && g.ledger.at(-1).k === 'shop') add('shopping', H.shop); if (g.news.length < b.news.length) add('results', 2); if (!b.running && g.running) { add('planning', H.plan + H.meal + H.look); } }
    b = g; } });
  add('ending', 200 / H.read + 8); return { T, sum: Object.values(T).reduce((a, x) => a + x, 0) / 3600, n: r.answered };
}
const wish = (id) => ({ plan: targeted(CAREERS.find((c) => c.id === id)), wish: id }), LIVES = [{ ...wish('chef'), social: true }, { ...wish('doctor'), social: true }, { ...wish('police'), social: true }, { plan: PLANS['균형 육성'], social: true }, { plan: PLANS['학업 중심'], social: false }, { plan: PLANS['친구 관계 중심'], social: true }];
for (const m of [12, 24, 36]) for (const who of Object.keys(WHO)) {
  const l = LIVES.map((x, i) => run(who, m, x.plan, { ...x, seed: 11 + i * 17 })), h = l.map((x) => x.sum), S = {}; for (const x of l) for (const [k, v] of Object.entries(x.T)) S[k] = (S[k] ?? 0) + v / 60 / l.length;
  console.log(`${m} months, ${who}: ${Math.min(...h).toFixed(2)}-${Math.max(...h).toFixed(2)} h, mean ${(h.reduce((a, x) => a + x, 0) / h.length).toFixed(2)} h, questions ${Math.round(l.reduce((a, x) => a + x.n, 0) / l.length)} |`, Object.entries(S).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(0)}m`).join(', '));
}
process.exit(0);
