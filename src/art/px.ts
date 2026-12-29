// A tiny pixel rasteriser. Everything drawn by the character generator goes through it: hard edges, no smoothing,
// one light direction (upper left), four tones a material. That is what keeps every sprite and portrait in one style.
export type P = [number, number];
export type Ramp = [number, number, number, number]; // outline, shade, base, light (0xRRGGBB)
const cl = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
export const rgb = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
export const mixc = (a: number, b: number, t: number) => { const x = rgb(a), y = rgb(b); return (cl(x[0] + (y[0] - x[0]) * t) << 16) | (cl(x[1] + (y[1] - x[1]) * t) << 8) | cl(x[2] + (y[2] - x[2]) * t); };
/** Shade leans to violet and light leans to cream, so colours stay warm instead of going grey. */
export const ramp = (base: number, k = 1): Ramp => [mixc(base, 0x2a1838, 0.68), mixc(base, 0x4a3468, 0.3 * k), base, mixc(base, 0xfff4dc, 0.34 * k)];

export class Mask {
  d: Uint8Array; w: number; h: number;
  constructor(w: number, h: number) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); }
  at(x: number, y: number) { if (y >= this.h) y = this.h - 1; return x >= 0 && y >= 0 && x < this.w ? this.d[y * this.w + x] : 0; }
  set(x: number, y: number, v = 1) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = v; return this; }
  ell(cx: number, cy: number, rx: number, ry: number, v = 1) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.set(x, y, v);
    return this;
  }
  rect(x: number, y: number, w: number, h: number, v = 1) { for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) this.set(i, j, v); return this; }
  /** A limb: a line whose radius runs from r0 to r1. */
  cap(x0: number, y0: number, x1: number, y1: number, r0: number, r1 = r0, v = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
      if ((x + 0.5 - x0 - dx * t) ** 2 + (y + 0.5 - y0 - dy * t) ** 2 <= r * r) this.set(x, y, v);
    }
    return this;
  }
  poly(p: P[], v = 1) {
    let lo = Infinity, hi = -Infinity; for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= hi; y++) {
      const xs: number[] = [], yy = y + 0.5;
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (a[1] <= yy !== b[1] <= yy) xs.push(a[0] + ((yy - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x + 0.5 < xs[i + 1]; x++) this.set(x, y, v);
    }
    return this;
  }
  /** A closed smooth shape through the points. */
  blob(p: P[], v = 1) { return this.poly(curve(p, true), v); }
  and(m: Mask) { for (let i = 0; i < this.d.length; i++) this.d[i] &= m.d[i]; return this; }
  minus(m: Mask) { for (let i = 0; i < this.d.length; i++) if (m.d[i]) this.d[i] = 0; return this; }
  or(m: Mask) { for (let i = 0; i < this.d.length; i++) this.d[i] |= m.d[i]; return this; }
  copy() { const m = new Mask(this.w, this.h); m.d.set(this.d); return m; }
}
export function curve(p: P[], closed = false, n = 7): P[] {
  const out: P[] = [], L = p.length, g = (i: number) => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([f(0), f(1)]); }
  }
  if (!closed) out.push(p[L - 1]);
  return out;
}
export interface PaintOpt { sh?: number; hi?: number; line?: boolean; flat?: boolean }
export class Px {
  w: number; h: number; d: Uint8ClampedArray;
  constructor(w: number, h: number) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  dot(x: number, y: number, c: number, a = 255) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c >> 16; this.d[i + 1] = (c >> 8) & 255; this.d[i + 2] = c & 255; this.d[i + 3] = a; }
  get(x: number, y: number) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return -1; const i = (y * this.w + x) * 4; return this.d[i + 3] ? (this.d[i] << 16) | (this.d[i + 1] << 8) | this.d[i + 2] : -1; }
  /** Paints a shape with its own light: a lit rim up-left, shade down-right, and a dark line around it. */
  paint(m: Mask, r: Ramp, o: PaintOpt = {}) {
    const sh = o.sh ?? 2, hi = o.hi ?? 1;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (!m.d[y * m.w + x]) continue;
      const edge = !m.at(x - 1, y) || !m.at(x + 1, y) || !m.at(x, y - 1) || !m.at(x, y + 1);
      let c = r[2];
      if (o.line !== false && edge) c = r[0];
      else if (!o.flat) { if (sh && (!m.at(x + sh, y + sh) || !m.at(x + sh + 1, y))) c = r[1]; else if (hi && (!m.at(x - hi - 1, y - hi - 1) || !m.at(x, y - hi - 1))) c = r[3]; }
      this.dot(x, y, c);
    }
    return this;
  }
  fill(m: Mask, c: number) { for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.d[y * m.w + x]) this.dot(x, y, c); return this; }
  line(p: P[], c: number, smooth = true, w = 1) {
    const q = smooth && p.length > 2 ? curve(p) : p;
    for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let k = 0; k <= n; k++) for (let j = 0; j < w; j++) this.dot(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n + j, c); }
    return this;
  }
  blit(s: Px, ox: number, oy: number, flip = false) { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (s.d[i + 3]) this.dot(ox + (flip ? s.w - 1 - x : x), oy + y, (s.d[i] << 16) | (s.d[i + 1] << 8) | s.d[i + 2]); } return this; }
}
