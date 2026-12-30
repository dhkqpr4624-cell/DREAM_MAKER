/** Is every career within reach in every school year? A player who works towards each career plays a whole game in each year and length.
 *  node scripts/careers-by-year.mjs [months] [share of right answers] */
const { engine } = await import('../tests/browser/lib.mjs'), { targeted, play, CAREERS, eligible, choices, needs, met } = await engine();
const lengths = (process.argv[2] ?? '12 24 36').split(' ').map(Number), acc = +(process.argv[3] ?? 0.9), list = CAREERS.filter((c) => c.id !== 'none'); let bad = 0;
for (const months of lengths) for (const grade of [3, 4, 5, 6]) {
  const miss = [], first = []; for (const c of list) { let at = -1, ok = false; for (const seed of [7, 19]) { const r = play(targeted(c), acc, seed, { wish: c.id, months, grade, social: true, onStep: (g) => { if (at < 0 && !g.step && eligible(g, c)) at = g.m; } }); if (eligible(r.g, c) || choices(r.g).some((x) => x.id === c.id)) { ok = true; break; } if (seed === 19) miss.push(`${c.id}(${needs(r.g, c).filter((n) => !met(n)).map((n) => `${n.k} ${Math.round(n.have)}/${n.need}`).join(', ')})`); } if (ok) first.push(at < 0 ? months : at); }
  bad += miss.length; first.sort((a, b) => a - b); console.log(`${months}개월 ${grade}학년: ${list.length - miss.length}/${list.length} 진로 도달, 가능해진 달 중앙값 ${first[first.length >> 1]}${miss.length ? ' | 못 미침: ' + miss.join(' ') : ''}`);
}
process.exit(bad ? 1 : 0);
