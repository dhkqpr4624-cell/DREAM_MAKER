// Draws the modular avatar and portrait. One appearance (Look) drives both. Role maps are recoloured by palette, never filtered.
import type { Expr, Look } from '../types/index.ts';
import { AV, EYES, FITS } from './look.ts';
import P from '../data/portrait.json';
const url = import.meta.glob('../../assets/avatar/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const CELL = 80, PIVOT: [number, number] = [40, 66];
export const DIR8 = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'] as const; export type Dir = (typeof DIR8)[number];
export type Pose = string;
interface Sheet { w: number; d: Uint8Array }
const sheets = new Map<string, Sheet>(), wait = new Map<string, Promise<void>>(), KEEP = 90;
export function loadSheet(n: string): Promise<void> {
  if (sheets.has(n)) return Promise.resolve(); let p = wait.get(n); if (p) return p;
  p = (async () => { const i = new Image(); i.src = url[`../../assets/avatar/${n}.png`]; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(i, 0, 0); const s = x.getImageData(0, 0, c.width, c.height).data, d = new Uint8Array(c.width * c.height); for (let k = 0; k < d.length; k++) d[k] = s[k * 4]; sheets.set(n, { w: c.width, d }); while (sheets.size > KEEP) { const old = [...sheets.keys()].find((k) => !k.startsWith('portrait') && !k.startsWith('body') && !k.startsWith('held')); if (!old) break; sheets.delete(old); } })().catch(() => {}).finally(() => wait.delete(n));
  wait.set(n, p); return p;
}
const sheet = (n: string): Sheet | null => { const s = sheets.get(n); if (!s) { void loadSheet(n); return null; } if (!n.startsWith('portrait')) { sheets.delete(n); sheets.set(n, s); } return s; };
const where = new Map<string, [string, number, number]>(); for (const [g, l] of Object.entries(AV.groups)) l.forEach((p, i) => where.set(p, [g, i, g === 'move' ? 8 : 4]));
export const FRAMES = 8, fpsOf = (p: Pose) => AV.fps[p] ?? 5;
export const groupOf = (p: Pose) => where.get(p)?.[0] ?? 'move';
/** Fetches what a character needs before a scene starts. */
export const preloadLook = (l: Look, poses: Pose[] = ['Idle']) => Promise.all([...new Set(poses.map(groupOf))].flatMap((g) => ['body_' + g, 'h' + l.hair + '_' + g, 'o' + l.outfit + '_' + g, ...(g === 'move' ? [] : ['held_' + g]), ...(l.glasses ? ['glass_' + g] : [])]).map(loadSheet));
type RGB = Uint32Array; const hx = (h: string) => (0xff000000 | (parseInt(h.slice(4, 6), 16) << 16) | (parseInt(h.slice(2, 4), 16) << 8) | parseInt(h.slice(0, 2), 16)) >>> 0;
const table = (l: string[]): RGB => { const t = new Uint32Array(l.length + 1); l.forEach((h, i) => { t[i + 1] = hx(h); }); return t; };
const mix = (a: number[], b: number[], t: number) => a.map((c, i) => Math.max(0, Math.min(255, Math.round(c * (1 - t) + b[i] * t))).toString(16).padStart(2, '0')).join(''), rgb = (h: string) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
/** The pack's own ramp for a chosen fabric colour. */
export const fabric = (h: string) => { const a = rgb(h), ink = [34, 29, 40], li = [247, 231, 203]; return [0.28, 0.54, 0.78, 1].map((t) => mix(ink, a, t)).concat([0.26, 0.49].map((t) => mix(a, li, t))); };
const hairRamp = (h: string) => { const r = rgb(h), k = [27, 24, 35], w = [255, 240, 207]; return [mix(k, r, 0.37), mix(k, r, 0.63), mix(k, r, 0.83), mix(r, r, 0), mix(r, w, 0.27), mix(r, w, 0.51)]; };
export const hairPal = (c: string) => (c.startsWith('#') ? hairRamp(c) : AV.hairColors[c] ?? AV.hairColors['Dark Brown']);
export function fitPal(l: Look): string[] { const f = FITS.get(l.outfit)!, s = f.schemes[l.scheme] ?? f.schemes.Default; return AV.channels.flatMap((c) => fabric(l.colors[c] && f.channels.includes(c) ? l.colors[c] : s[c])).concat(AV.fixed); }
const looks = new Map<string, { body: RGB; face: RGB; hair: RGB; fit: RGB; pface: RGB }>();
export const lookKey = (l: Look) => [l.sex[0], l.skin, l.hair, l.hairColor, l.eyeColor, l.outfit, l.scheme, Object.entries(l.colors).sort().join(), l.glasses ? 1 : 0].join('|');
function tables(l: Look, k: string) {
  let t = looks.get(k); if (t) return t; const skin = AV.skin[l.skin], h = hairPal(l.hairColor), e = EYES[l.eyeColor] ?? EYES.Hazel;
  t = { body: table([...skin, ...AV.underwear]), face: table([...skin, ...e, AV.lash, '3a3048']), hair: table([...h, ...AV.tie]), fit: table(fitPal(l)), pface: table([...skin, ...h.slice(0, 3), ...e, ...P.fixed]) }; if (looks.size > 80) looks.clear(); looks.set(k, t); return t;
}
const HELD = table(AV.held);
export interface Frame { cv: HTMLCanvasElement; /** 1 where a pixel stays in front of a desk: arms and what they hold */ arm: Uint8Array | null }
const memo = new Map<string, Frame>(), MAX = 1400;
/** One 80 x 80 frame, or null while its sheets are still loading. */
export function frame(l: Look, pose: Pose, dir: Dir, f: number): Frame | null {
  const lk = lookKey(l), w = where.get(pose) ?? where.get('Idle')!, [g, row, n] = w; let di = n === 8 ? DIR8.indexOf(dir) : AV.dirs.indexOf(dir); if (di < 0) di = 0; f = ((f % 8) + 8) % 8;
  const k = lk + pose + di + f, got = memo.get(k); if (got) { memo.delete(k); memo.set(k, got); return got; }
  const b = sheet('body_' + g), h = sheet(`h${l.hair}_${g}`), o = sheet(`o${l.outfit}_${g}`), held = g === 'move' ? null : sheet('held_' + g), gl = l.glasses ? sheet('glass_' + g) : null; if (!b || !h || !o || (g !== 'move' && !held) || (l.glasses && !gl)) return null;
  const y = row * n + di, T = tables(l, lk), out = new Uint32Array(6400), arm = g === 'move' ? null : new Uint8Array(6400);
  const put = (s: Sheet, c: number, col: number, t: RGB, flag = false, all = false) => { const off = (80 - c) / 2; for (let v = 0; v < c; v++) { let i = (y * c + v) * s.w + col * c, q = (v + off) * 80 + off; for (let u = 0; u < c; u++, i++, q++) { const r = s.d[i]; if (r) { out[q] = t[r & 63]; if (arm && flag) arm[q] = all || r & 64 ? 1 : 0; } } } };
  put(h, 80, f + 8, T.hair); if (held) put(held, 80, f + 8, HELD, true, true); put(o, 64, f + 8, T.fit); put(b, 64, f, T.body, true); put(b, 64, f + 8, T.face); if (gl) put(gl, 64, f, T.face); put(o, 64, f, T.fit, true); put(h, 80, f, T.hair, true); if (held) put(held, 80, f, HELD, true, true);
  const cv = document.createElement('canvas'); cv.width = cv.height = 80; cv.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(out.buffer), 80, 80), 0, 0);
  const r = { cv, arm }; memo.set(k, r); if (memo.size > MAX) memo.delete(memo.keys().next().value!); return r;
}
const faces = new Map<string, HTMLCanvasElement>();
export const portraitReady = () => ['portrait_face', 'portrait_hair', 'portrait_fit_Male', 'portrait_fit_Female'].every((n) => sheets.has(n));
export const preloadPortraits = () => Promise.all(['portrait_face', 'portrait_hair', 'portrait_fit_Male', 'portrait_fit_Female', 'body_move'].map(loadSheet));
/** The 128 x 128 bust for the same Look. Null until the four portrait sheets are in. */
export function bust(l: Look, ex: Expr = 'normal'): HTMLCanvasElement | null {
  const lk = lookKey(l), k = lk + ex, got = faces.get(k); if (got) return got; const fc = sheet('portrait_face'), hr = sheet('portrait_hair'), ft = sheet('portrait_fit_' + l.sex); if (!fc || !hr || !ft) return null;
  const T = tables(l, lk), out = new Uint32Array(16384), base = new Uint32Array(16384), s = l.sex === 'Female' ? 1 : 0, hi = P.hair.indexOf(l.hair) * 2, oi = P.fits.indexOf(l.outfit) * 2;
  const each = (q: Sheet, cell: number, cols: number, f: (r: number, i: number) => void) => { const x0 = (cell % cols) * 128, y0 = Math.floor(cell / cols) * 128; for (let v = 0; v < 128; v++) for (let u = 0; u < 128; u++) { const r = q.d[(y0 + v) * q.w + x0 + u]; if (r) f(r, v * 128 + u); } };
  each(hr, hi + 1, 8, (r, i) => { out[i] = T.hair[r]; }); each(ft, oi + 1, 8, (r, i) => { out[i] = T.fit[r]; }); each(fc, s, 5, (r, i) => { base[i] = T.pface[r]; });
  each(ft, oi, 8, (_, i) => { base[i] = 0; }); each(hr, hi, 8, (r, i) => { if (r === 64) base[i] = 0; }); for (let i = 0; i < 16384; i++) if (base[i]) out[i] = base[i];
  each(fc, 3 + s * 10 + Math.max(0, P.expr.indexOf(ex)), 5, (r, i) => { out[i] = T.pface[r]; }); if (l.glasses) each(fc, 2, 5, (r, i) => { out[i] = T.pface[r]; });
  each(ft, oi, 8, (r, i) => { if (r !== 64) out[i] = T.fit[r]; }); each(hr, hi, 8, (r, i) => { if (r !== 64) out[i] = T.hair[r]; });
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; cv.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(out.buffer), 128, 128), 0, 0); if (faces.size > 260) faces.clear(); faces.set(k, cv); return cv;
}
