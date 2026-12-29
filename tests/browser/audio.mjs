// Listens to the game's output with an analyser: is there sound, does it clip, does muting work?
import { open, serve } from './lib.mjs';
const s = await serve(process.argv[2] ?? 'dist'), { b, c, errors } = await open(s.url), p = await c.newPage();
await p.addInitScript(() => { const f = AudioContext.prototype.createDynamicsCompressor; AudioContext.prototype.createDynamicsCompressor = function () { const n = f.call(this), a = this.createAnalyser(); a.fftSize = 32768; n.connect(a); window.__a = a; return n; }; });
await p.goto(s.url); const lvl = async (ms = 4000) => { let pk = 0, sum = 0, n = 0; for (let t = 0; t < ms; t += 500) { await p.waitForTimeout(500); const r = await p.evaluate(() => { const d = new Float32Array(window.__a.fftSize); window.__a.getFloatTimeDomainData(d); let m = 0, q = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); q += v * v; } return [m, q / d.length]; }); pk = Math.max(pk, r[0]); sum += r[1]; n++; } return { peak: +pk.toFixed(3), rms: +Math.sqrt(sum / n).toFixed(4) }; };
const B = (n) => p.getByRole('button', { name: n }).first(); await B('환경 설정').click(); console.log('title', await lvl()); await p.getByLabel('배경 음악').fill('0'); await p.waitForTimeout(1200); console.log('music muted', await lvl(1500)); await B('×2').click(); await p.waitForTimeout(40); console.log('effect', await lvl(500));
console.log(errors); await b.close(); s.close();
