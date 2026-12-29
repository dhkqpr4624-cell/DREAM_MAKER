// node scripts/simulate.mjs : plays many whole games without a screen, at all three lengths, and writes production/qa/sim.json
import { createServer } from 'vite'; import fs from 'node:fs';
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const { play, PLANS, targeted, CAREERS, SUBJ, LIFE } = await vite.ssrLoadModule('/src/systems/bot.ts');
const out = { plans: [], careers: [] }, sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
for (const months of [12, 24, 36]) for (const [name, plan] of Object.entries(PLANS)) for (const acc of [0.3, 0.6, 0.9]) {
  const { g, answered, stats: s } = play(plan, acc, 11, { months, social: name.includes('친구'), love: true });
  out.plans.push({ months, name, acc, career: CAREERS.find((c) => c.id === g.done).name, ac: SUBJ.map((k) => g.ac[k]), life: LIFE.map((k) => g.life[k]), money: g.money, low: s.low, over: s.over, support: s.support, contests: s.contests, wins: s.wins, ranks: g.contests.map((c) => c.rank), met: g.met.length, stories: sum(g.story), open: g.open.length, answered, purse: s.months });
}
for (const months of [12, 24, 36]) for (const c of CAREERS) if (c.id !== 'none') { const hit = {}; let over = 0; for (const acc of [0.3, 0.6, 0.9]) { const r = play(targeted(c), acc, 5, { wish: c.id, months }); hit[acc] = +(r.g.done === c.id); over += r.stats.over; } out.careers.push({ months, id: c.id, name: c.name, hit, over }); }
fs.mkdirSync('production/qa', { recursive: true }); fs.writeFileSync('production/qa/sim.json', JSON.stringify(out));
for (const p of out.plans) console.log(p.months, p.name, p.acc, '→', p.career, '|', p.ac.join('/'), '|', p.life.join('/'), '|', `${p.money}G low${p.low} over${p.over} support${p.support} ranks ${p.ranks.join('')} met${p.met} st${p.stories} q${p.answered}`);
for (const m of [12, 24, 36]) console.log(m, out.careers.filter((c) => c.months === m).map((c) => `${c.id}:${Object.values(c.hit).join('')}${c.over ? '!' + c.over : ''}`).join(' '));
await vite.close();
