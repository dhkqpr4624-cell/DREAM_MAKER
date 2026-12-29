import meta from '../data/places-art.json';
import type { Season } from '../systems/CalendarSystem.ts';
const url = import.meta.glob('../../assets/scenes/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const PW = 640, PH = 360;
export type Pt = [number, number];
export interface Art { spot: Pt; npc: Pt[]; oy: number; depth: boolean; spots?: Record<string, [number, number, number, number]>; /** furniture footprints: x, y, width, depth on the floor */ b?: [number, number, number, number][] }
const M = meta as unknown as Record<string, Art>, ALIAS: Record<string, string> = { shelterroom: 'shelter', libraryroom: 'library', museumhall: 'museum', ecoroom: 'ecopark' };
export const artName = (id: string, s: Season | 'dusk') => { id = ALIAS[id] ?? id; return M[`${id}-${s}`] ? `${id}-${s}` : M[id] ? id : 'studyroom'; };
export const art = (n: string) => M[n];
export const isRoom = (n: string) => !/^(park|ecopark|playground|town|schoolyard|street|shopstreet|night|firestation|stadium|farm)/.test(n);
export const isOut = (n: string) => !isRoom(n);
/** Floor units to canvas pixels, and back. */
export const toPx = (n: string, x: number, y: number): Pt => [320 + x - y, (M[n]?.oy ?? 102) + (x + y) / 2];
export const toFloor = (n: string, [a, b]: Pt): Pt => { const u = a - 320, v = 2 * (b - (M[n]?.oy ?? 102)); return [(u + v) / 2, (v - u) / 2]; };
const imgs = new Map<string, HTMLImageElement>();
export function image(n: string): HTMLImageElement { let i = imgs.get(n); if (!i) { i = new Image(); i.src = url[`../../assets/scenes/${n}.png`] ?? ''; imgs.set(n, i); } return i; }
export const placeUrl = (n: string) => url[`../../assets/scenes/${n}.png`];
const maps = new Map<string, Uint8ClampedArray | null>();
/** How far forward the furniture at each pixel stands, so it can cover whoever is behind it. */
export function depthMap(n: string): Uint8ClampedArray | null {
  if (!M[n]?.depth) return null; const got = maps.get(n); if (got) return got;
  const i = image(n + '_depth'); if (!i.complete || !i.naturalWidth) return null;
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, PW, PH).data, o = new Uint8ClampedArray(PW * PH); for (let k = 0; k < o.length; k++) o[k] = d[k * 4]; if (maps.size > 12) maps.delete(maps.keys().next().value!); maps.set(n, o); return o;
}
export const ready = (n: string) => Promise.all([image(n).decode().catch(() => {}), M[n]?.depth ? image(n + '_depth').decode().catch(() => {}) : null]);
/** A walkable way across the floor, around the furniture. Points are floor units. */
export function route(n: string, from: Pt, to: Pt): Pt[] {
  const S = 9, O = -30, N = 36, B = M[n]?.b ?? [], hit = (x: number, y: number, p = 5) => B.some(([a, b, w, d]) => x > a - p && y > b - p && x < a + w + p && y < b + d + p), at = ([x, y]: Pt): Pt => [Math.max(0, Math.min(N - 1, Math.round((x - O) / S))), Math.max(0, Math.min(N - 1, Math.round((y - O) / S)))];
  const s = at(from), t = at(to), lim = isOut(n) ? [0, N - 1] : [4, 30], free = (x: number, y: number) => x >= lim[0] && y >= lim[0] && x <= lim[1] && y <= lim[1] && (Math.abs(x - s[0]) + Math.abs(y - s[1]) < 3 || Math.abs(x - t[0]) + Math.abs(y - t[1]) < 3 || !hit(x * S + O, y * S + O));
  const prev = new Int32Array(N * N).fill(-1), cost = new Float32Array(N * N).fill(1e9), key = (x: number, y: number) => y * N + x, open: number[] = [key(...s)]; cost[open[0]] = 0; const goal = key(...t);
  while (open.length) { let bi = 0; for (let i = 1; i < open.length; i++) if (cost[open[i]] < cost[open[bi]]) bi = i; const k = open.splice(bi, 1)[0]; if (k === goal) break; const x = k % N, y = (k / N) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (!free(a, b) || (dx && dy && (!free(a, y) || !free(x, b)))) continue; const c = cost[k] + (dx && dy ? 1.414 : 1), q = key(a, b); if (c < cost[q] - 1e-4) { if (cost[q] > 1e8) open.push(q); cost[q] = c; prev[q] = k; } } }
  if (prev[goal] < 0) return [from, to]; const out: Pt[] = [to]; for (let k = prev[goal]; k >= 0 && k !== key(...s); k = prev[k]) out.push([(k % N) * S + O, ((k / N) | 0) * S + O]); out.push(from); out.reverse();
  // Drop points that lie on a straight run.
  return out.filter((p, i) => i === 0 || i === out.length - 1 || Math.sign(p[0] - out[i - 1][0]) !== Math.sign(out[i + 1][0] - p[0]) || Math.sign(p[1] - out[i - 1][1]) !== Math.sign(out[i + 1][1] - p[1]));
}
/** Loads small pictures first in the background, a few at a time, so no place appears late. */
export async function preload() { const all = Object.keys(url).map((k) => k.slice(k.lastIndexOf('/') + 1, -4)); for (let i = 0; i < all.length; i += 4) await Promise.all(all.slice(i, i + 4).map((n) => image(n).decode().catch(() => {}))); }
