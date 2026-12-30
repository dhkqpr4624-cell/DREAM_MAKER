// node scripts/balance-report.mjs : turns production/qa/sim.json into BALANCE_REPORT.md
import fs from 'node:fs'; const d = JSON.parse(fs.readFileSync('production/qa/sim.json')), D = JSON.parse(fs.readFileSync('src/data/durations.json')), pc = (x) => `${Math.round(x * 100)}%`, M = [12, 24, 36];
const miss = (m, a) => d.careers.filter((c) => c.months === m && !c.hit[a]).map((c) => c.name).join(', ') || 'none';
fs.writeFileSync('BALANCE_REPORT.md', `# Balance report, version 2.3 alpha

Made by \`npm run sim\` and \`node scripts/balance-report.mjs\`. An automatic player plays whole games through the same
rules as the real game: it chooses meals by its purse, buys season clothes when it can, goes out twice a month and enters a contest
when it is at all prepared. It answers right with a fixed probability; one game per row, always with the same seed. **No children have
played this build**, so treat the tuning as a starting point. All numbers below are game rules, not advice about food, work or study.

## What the chosen length changes

| | 1 year | 2 years | 3 years |
|---|---|---|---|
${[['Learning per right answer', 'ac'], ['Life-skill growth', 'life'], ['Friendship growth', 'rel'], ['Part of an unlock threshold that applies', 'unlock']].map(([t, k]) => `| ${t} | ${M.map((m) => '×' + D[m][k]).join(' | ')} |`).join('\n')}
| Career needs: school subjects / life skills / experience | ${M.map((m) => ['ac', 'life', 'exp'].map((k) => '×' + D[m].career[k]).join(' / ')).join(' | ')} |
| "Fully prepared" for a contest: subject / life skill | ${M.map((m) => `${D[m].contest.ac} / ${D[m].contest.life}`).join(' | ')} |

Prices, wages, meals, energy and stress are the same in every length; a test checks this.

${M.map((m) => `## ${m} months

| Strategy | Right answers | Ending without a chosen dream | Money at the end | Lowest | Months on the free table | Went back a day | Contest places, in order | Questions |
|---|---|---|---|---|---|---|---|---|
${d.plans.filter((p) => p.months === m).map((p) => `| ${p.name} | ${pc(p.acc)} | ${p.career} | ${p.money}G | ${p.low}G | ${p.support} | ${p.over} | ${p.ranks.join(' ') || '–'} | ${p.answered} |`).join('\n')}

Careers aimed for on purpose and not reached (of 40), with 30% right: ${miss(m, '0.3')}. With 60%: ${miss(m, '0.6')}. With 90%: ${miss(m, '0.9')}.
`).join('\n')}
## What this shows

- **Money.** Study only (공부만 반복) empties the purse in about two months and then lives on free self-study and the family table. Plans that add a week of
  work when the purse is light stay above zero for the whole game. Work only makes far more money than there is to buy, and pays for it in
  school subjects. Nobody was ever stuck: the starter jobs, self-study, rest at home and the family table are always there.
- **Condition.** Plans that never rest (공부만, 아르바이트만) are stopped again and again; plans that rest when tired are not stopped at all.
- **Contests.** The first contest of a game was never won: fourth place at best, even with 90% right. First places come later, and mostly to those who answer well *and* practised.
- **Work and exercise** ask no questions. Each day goes well with a chance made of the needed abilities, the weeks already spent on that very job, its difficulty, energy and stress.
- **Careers.** Somebody who aims for a career reaches it in every length with 60% or 90% right. With 30% those that rest on schooling cannot be reached: they ask for half the answers in their subjects to be right. Plans that do a little of everything end with 회사원 or with nothing ready, not with a long list. At the end the player chooses; the automatic player takes the wish, or else the most suitable.
`);
console.log('BALANCE_REPORT.md written');
