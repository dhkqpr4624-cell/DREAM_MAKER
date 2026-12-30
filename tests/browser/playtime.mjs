// The estimated playtime under each length, and that every length still starts and goes on. node tests/browser/playtime.mjs
import { open, serve } from './lib.mjs';
const s = await serve(); let fail = 0, n = 0; const is = (name, a, x) => { n++; const ok = JSON.stringify(a) === JSON.stringify(x); if (!ok) fail++; console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : `got ${JSON.stringify(a)} wanted ${JSON.stringify(x)}`); };
const WANT = { 12: '예상 약 1~2시간', 24: '예상 약 2~4시간', 36: '예상 약 3~6시간' };
for (const m of [12, 24, 36]) for (const vp of m === 24 ? [{ width: 1366, height: 768 }, { width: 844, height: 390 }] : [{ width: 1366, height: 768 }]) {
  const { p, b, errors } = await open(s.url, vp), L = `${m} (${vp.width}): `; p.setDefaultTimeout(9000); const B = (t, o) => p.getByRole('button', { name: t, ...o }).first(), state = () => p.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('dreammaker.save1')); });
  await B('새 게임').click(); await B('여기서 시작').click(); await p.click(`[data-grade="${process.env.GRADE ?? 5}"]`); await B(/학년으로 시작/).click(); for (let i = 0; i < 40 && !(await B('나의 이야기 시작하기').count()); i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(60); } await B('나의 이야기 시작하기').click();
  await p.getByLabel('이름', { exact: true }).fill('도담'); await B('다음', { exact: true }).click(); await p.locator('[data-months="24"]').waitFor();
  for (const x of [12, 24, 36]) { const t = p.locator(`[data-months="${x}"] [data-time="${x}"]`); is(`${L}${x} shows its time with a clock`, [(await t.innerText()).trim(), await t.locator('canvas, svg, img, .icon').count() > 0], [WANT[x], true]); is(`${L}${x} fits in its card`, await p.locator(`[data-months="${x}"]`).evaluate((e) => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1), true); }
  is(`${L}two years is chosen and recommended`, [await p.locator('[data-months="24"]').getAttribute('aria-checked'), await p.locator('[data-months="24"]').getByText('추천').count(), await p.getByText('추천').count()], ['true', 1, 1]);
  if (process.env.SHOT) { await p.waitForTimeout(600); await p.screenshot({ path: `${process.env.SHOT}/length-${m}-${vp.width}.png` }); }
  await p.locator(`[data-months="${m}"]`).click(); await p.getByRole('switch').click(); await B(/시작하기$/).click(); await p.waitForTimeout(300); let g = await state(); is(`${L}starts`, [g.cfg.months, g.name, g.money], [m, '도담', 300]);
  for (let i = 0; i < 60 && (g = await state()).step; i++) { if (await p.locator('button .key').count()) await p.keyboard.press('1'); else await p.keyboard.press('Enter'); await p.waitForTimeout(90); } is(`${L}the opening leads home`, [g.step, await p.locator('[data-tut=schedule]').count()], [null, 1]);
  await p.reload(); await B('이어하기').click(); await p.waitForTimeout(400); is(`${L}the save goes on`, [(await state()).cfg.months, await p.locator('[data-tut=schedule]').count()], [m, 1]); is(`${L}no console errors`, errors, []); await b.close();
}
console.log(`${n - fail} of ${n} passed`); s.close(); process.exit(fail ? 1 : 0);
