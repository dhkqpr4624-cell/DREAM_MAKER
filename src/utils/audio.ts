// All sound is made here: a small step sequencer for the music and short synth voices for the effects. No audio files.
type Voice = 'pluck' | 'pad' | 'bell' | 'bass' | 'flute' | 'soft';
interface Song { bpm: number; root: number; minor?: boolean; ch: number[]; lead: Voice; arp: Voice; dens: number; seed: number; perc?: number; swing?: number }
export const SONGS: Record<string, Song> = {
  title: { bpm: 76, root: 60, ch: [0, 5, 3, 4, 0, 2, 3, 4], lead: 'bell', arp: 'pluck', dens: 0.5, seed: 3 }, home: { bpm: 88, root: 62, ch: [0, 3, 4, 0, 5, 3, 1, 4], lead: 'flute', arp: 'pluck', dens: 0.45, seed: 11 },
  spring: { bpm: 104, root: 65, ch: [0, 4, 5, 3], lead: 'bell', arp: 'pluck', dens: 0.6, seed: 5, perc: 1 }, summer: { bpm: 122, root: 67, ch: [0, 3, 4, 3, 0, 5, 3, 4], lead: 'pluck', arp: 'pluck', dens: 0.65, seed: 8, perc: 2 },
  fall: { bpm: 78, root: 57, minor: true, ch: [0, 5, 2, 6], lead: 'flute', arp: 'soft', dens: 0.4, seed: 21 }, winter: { bpm: 70, root: 64, ch: [0, 2, 3, 4], lead: 'bell', arp: 'soft', dens: 0.35, seed: 33 },
  study: { bpm: 72, root: 60, ch: [0, 5, 1, 4], lead: 'soft', arp: 'soft', dens: 0.22, seed: 14 }, work: { bpm: 116, root: 65, ch: [0, 5, 3, 4], lead: 'pluck', arp: 'pluck', dens: 0.6, seed: 9, perc: 2, swing: 0.12 }, rest: { bpm: 82, root: 63, ch: [0, 3, 0, 4], lead: 'flute', arp: 'soft', dens: 0.35, seed: 27 },
  day: { bpm: 94, root: 62, ch: [0, 5, 3, 4], lead: 'flute', arp: 'pluck', dens: 0.45, seed: 16 }, calm: { bpm: 74, root: 60, ch: [0, 4, 3, 0], lead: 'bell', arp: 'soft', dens: 0.35, seed: 44 }, sad: { bpm: 66, root: 57, minor: true, ch: [0, 5, 3, 4], lead: 'soft', arp: 'soft', dens: 0.35, seed: 52 }, hope: { bpm: 86, root: 65, ch: [3, 4, 5, 0, 3, 4, 0, 0], lead: 'bell', arp: 'pluck', dens: 0.5, seed: 61 },
  festival: { bpm: 126, root: 62, ch: [0, 4, 3, 4], lead: 'pluck', arp: 'pluck', dens: 0.7, seed: 70, perc: 2 }, exam: { bpm: 90, root: 58, minor: true, ch: [0, 3, 5, 4], lead: 'soft', arp: 'pluck', dens: 0.25, seed: 81 }, ending: { bpm: 72, root: 60, ch: [0, 4, 5, 2, 3, 0, 1, 4], lead: 'bell', arp: 'soft', dens: 0.5, seed: 90 },
};
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
let ctx: AudioContext | null = null, bgm: GainNode, sfx: GainNode, now = '', timer = 0, step = 0, at = 0, vol = { bgm: 0.5, sfx: 0.7 };
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12), h = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
function start() { if (ctx) { if (ctx.state !== 'running') void ctx.resume().catch(() => {}); /* An iPad also says 'interrupted'. */ return; } try { ctx = new AudioContext(); } catch { return; } const c = ctx.createDynamicsCompressor(); c.connect(ctx.destination); bgm = ctx.createGain(); sfx = ctx.createGain(); bgm.connect(c); sfx.connect(c); setVolume(vol.bgm, vol.sfx); }
export function setVolume(b: number, s: number) { vol = { bgm: b, sfx: s }; if (ctx) { bgm.gain.setTargetAtTime(b * 0.8, ctx.currentTime, 0.05); sfx.gain.setTargetAtTime(s * 1, ctx.currentTime, 0.02); } }
function tone(out: AudioNode, v: Voice, m: number, t: number, len: number, g: number) {
  if (!ctx) return; const o = ctx.createOscillator(), a = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass';
  o.type = v === 'pluck' ? 'triangle' : v === 'pad' ? 'sawtooth' : v === 'bass' ? 'triangle' : 'sine'; o.frequency.value = hz(m); f.frequency.value = v === 'pad' ? 900 : v === 'pluck' ? 2600 : 4000;
  const atk = v === 'pad' ? 0.3 : v === 'flute' ? 0.06 : 0.006; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.exponentialRampToValueAtTime(0.0008, t + len + (v === 'bell' ? 0.7 : 0.12)); o.connect(f).connect(a).connect(out); o.start(t); o.stop(t + len + 0.9);
  if (v === 'bell' || v === 'flute') { const p = ctx.createOscillator(), q = ctx.createGain(); p.type = 'sine'; p.frequency.value = hz(m) * (v === 'bell' ? 3.01 : 2); q.gain.setValueAtTime(g * (v === 'bell' ? 0.22 : 0.16), t); q.gain.exponentialRampToValueAtTime(0.0005, t + len * (v === 'bell' ? 0.6 : 1)); p.connect(q).connect(out); p.start(t); p.stop(t + len + 0.2); }
}
function hit(t: number, g: number, hi: boolean) { if (!ctx) return; const n = ctx.createBufferSource(), b = ctx.createBuffer(1, 1600, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 1600; i++) d[i] = (h(i + 7) * 2 - 1) * (1 - i / 1600) ** 3; n.buffer = b; const f = ctx.createBiquadFilter(), a = ctx.createGain(); f.type = hi ? 'highpass' : 'lowpass'; f.frequency.value = hi ? 6000 : 300; a.gain.value = g; n.connect(f).connect(a).connect(bgm); n.start(t); }
function tick() {
  if (!ctx || !now) return; const s = SONGS[now], d = 60 / s.bpm / 2, sc = s.minor ? MIN : MAJ, note = (k: number, o = 0) => s.root + sc[((k % 7) + 7) % 7] + 12 * (Math.floor(k / 7) + o);
  while (at < ctx.currentTime + 0.35) {
    const bar = Math.floor(step / 8), i = step % 8, c = s.ch[bar % s.ch.length], t = at + (i % 2 ? d * (s.swing ?? 0) : 0);
    if (i === 0) { tone(bgm, 'bass', note(c, -2), t, d * 3.4, 0.4); for (const k of [0, 2, 4]) tone(bgm, 'pad', note(c + k, -1), t, d * 7.6, 0.035); } if (i === 4) tone(bgm, 'bass', note(c + 4, -2), t, d * 3, 0.26);
    const ar = [0, 2, 4, 7, 4, 2, 4, 2][i]; if (i % 2 === 0 || s.dens > 0.42) tone(bgm, s.arp, note(c + ar, 0), t, d * 1.2, s.arp === 'soft' ? 0.12 : 0.1);
    // The tune: a two-bar idea that returns, answered by a second one, so it can be remembered.
    const ph = Math.floor(bar / 2) % 4, id = ph === 2 ? 1 : 0, q = s.seed * 31 + id * 97 + (step % 16), last = ph === 3 && step % 16 > 11;
    if (h(q) < s.dens && !last) { const r = [0, 2, 4, 5, 4, 2, 1, 7][Math.floor(h(q + 0.5) * 8)]; tone(bgm, s.lead, note(i % 4 === 0 ? c + [0, 2, 4][Math.floor(h(q + 3) * 3)] : c + r, 1), t, d * (h(q + 9) > 0.6 ? 2.6 : 1.4), 0.17); } else if (last && i === 4) tone(bgm, s.lead, note(0, 1), t, d * 4, 0.17);
    if (s.perc) { if (i % 4 === 0) hit(t, 0.5, false); if (s.perc > 1 ? i % 2 === 1 : i === 4) hit(t, 0.1, true); }
    step++; at += d;
  }
}
export function music(id: string) { if (!SONGS[id]) id = 'home'; if (id === now) return; now = id; step = 0; if (ctx) { at = ctx.currentTime + 0.08; } }
export function unlockAudio() { const first = !ctx; start(); if (first && ctx) { at = (ctx as AudioContext).currentTime + 0.1; timer = window.setInterval(tick, 120); void timer; document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx?.suspend(); else { void ctx?.resume(); if (ctx) at = Math.max(at, ctx.currentTime + 0.05); } }); } }
const FX: Record<string, [Voice, number[], number, number][]> = { hover: [['soft', [88], 0.025, 0.05]], pick: [['pluck', [74, 78], 0.03, 0.2]], assign: [['pluck', [76, 83], 0.05, 0.3], ['bell', [88], 0.05, 0.12]], remove: [['pluck', [71, 66], 0.05, 0.26]], confirm: [['bell', [74, 79, 86], 0.08, 0.34]], yes: [['bell', [79, 86], 0.08, 0.4]], miss: [['soft', [63, 58], 0.12, 0.42]], rest: [['flute', [76, 79], 0.14, 0.2]], week: [['bell', [72, 79, 84], 0.12, 0.34]], month: [['bell', [67, 72, 76, 79, 84, 88], 0.11, 0.38]], click: [['pluck', [79], 0.05, 0.3]], back: [['pluck', [72], 0.05, 0.3]], page: [['soft', [76, 81], 0.05, 0.25]], ok: [['bell', [76, 83, 88], 0.1, 0.4]], no: [['soft', [62, 58], 0.16, 0.4]], great: [['bell', [72, 76, 79, 84, 88], 0.09, 0.4]], good: [['bell', [72, 76, 79], 0.1, 0.35]], poor: [['flute', [67, 65], 0.16, 0.3]], fail: [['soft', [64, 62, 59], 0.18, 0.35]], up: [['pluck', [81, 86], 0.05, 0.22]], down: [['pluck', [69, 64], 0.06, 0.2]], heart: [['bell', [84, 88, 91], 0.08, 0.3]], money: [['bell', [91, 96], 0.05, 0.3]], event: [['bell', [79, 84, 79, 88], 0.09, 0.32]], fanfare: [['pluck', [72, 72, 72, 77, 76, 77, 84], 0.12, 0.4]] };
export function sound(id: keyof typeof FX | string) { if (!ctx || !vol.sfx) return; let t = ctx.currentTime + 0.005; for (const [v, ns, d, g] of FX[id] ?? []) for (const n of ns) { tone(sfx, v, n, t, d * 1.6, g); t += d; } }
