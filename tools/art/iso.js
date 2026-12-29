// Isometric painter: 2:1 projection, units are px along each axis. It records colour, normal, glow and "in front of the
// character" for every px; Pixelcore then lights the result. sx = ox + x - y, sy = oy + (x + y) / 2 - z.
export const W = 640, H = 360;
const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
export const mix = (a, b, t) => { const f = (s) => cl(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (f(16) << 16) | (f(8) << 8) | f(0); };
export const dk = (c, t) => mix(c, 0x2a1c44, t), lt = (c, t) => mix(c, 0xfff2d8, t);
export const hash = (x, y = 0, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const N = { top: [0, -0.75], L: [-0.62, 0.2], R: [0.62, 0.2], flat: [0, 0] };
export class Iso {
  constructor(ox = 320, oy = 102) { this.ox = ox; this.oy = oy; const n = W * H; this.c = new Int32Array(n).fill(-1); this.nx = new Float32Array(n); this.ny = new Float32Array(n); this.em = new Uint8Array(n); this.ao = new Uint8Array(n); this.fr = new Uint16Array(n); this.lights = []; this.front = 0; this.glow = 0; }
  put(x, y, c, n = N.flat) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || c == null || c < 0) return; const i = y * W + x; this.c[i] = c; this.nx[i] = n[0]; this.ny[i] = n[1]; this.em[i] = this.glow; this.fr[i] = this.front; this.ao[i] = 0; }
  p(x, y, z = 0) { return [this.ox + x - y, this.oy + (x + y) / 2 - z]; }
  light(x, y, z, color, radius = 90, k = 0.6) { const [a, b] = this.p(x, y, z); this.lights.push({ x: a, y: b, color, radius, k }); }
  /** Horizontal face. f(u, v) gives the colour. */
  top(x, y, z, w, d, f, n = N.top) {
    const g = typeof f === 'function' ? f : () => f;
    for (let sy = Math.floor(this.oy + (x + y) / 2 - z); sy <= this.oy + (x + w + y + d) / 2 - z; sy++) for (let sx = Math.floor(this.ox + x - y - d); sx <= this.ox + x + w - y; sx++) { const a = sx + 0.5 - this.ox, b = 2 * (sy + 0.5 - this.oy + z), u = (a + b) / 2 - x, v = (b - a) / 2 - y; if (u >= 0 && v >= 0 && u < w && v < d && !(this.clip && z < 4 && (x + u < this.clip[0] || y + v < this.clip[1] || x + u >= this.clip[2] || y + v >= this.clip[3]))) this.put(sx, sy, g(u, v), n); }
  }
  /** The face looking down-left (plane y = const), u along x, v up. */
  L(x, y, z, w, h, f, n = N.L) { const g = typeof f === 'function' ? f : () => f; for (let i = 0; i < w; i++) { const sx = this.ox + x + i - y, base = this.oy + (x + i + y) / 2 - z; for (let j = 0; j < h; j++) this.put(sx, Math.floor(base - j - 0.001), g(i, j), n); } }
  /** The face looking down-right (plane x = const), u along y from the near corner back, v up. */
  R(x, y, z, d, h, f, n = N.R) { const g = typeof f === 'function' ? f : () => f; for (let i = 0; i < d; i++) { const sx = this.ox + x - (y + i) - 1, base = this.oy + (x + y + i + 1) / 2 - z; for (let j = 0; j < h; j++) this.put(sx, Math.floor(base - j - 0.001), g(i, j), n); } }
  box(x, y, z, w, d, h, c, o = {}) {
    const t = o.t ?? lt(c, 0.12), l = o.l ?? c, r = o.r ?? dk(c, 0.2), e = o.e ?? dk(c, 0.55);
    this.L(x, y + d, z, w, h, (u, v) => { const k = typeof l === 'function' ? l(u, v) : l; return u < 1 || v < 1 ? mix(k, e, 0.6) : k; });
    this.R(x + w, y, z, d, h, (u, v) => { const k = typeof r === 'function' ? r(u, v) : r; return u < 1 || v < 1 ? mix(k, e, 0.6) : k; });
    this.top(x, y, z + h, w, d, (u, v) => { const k = typeof t === 'function' ? t(u, v) : t; return u >= w - 1 || v >= d - 1 ? lt(k, 0.3) : u < 1 || v < 1 ? mix(k, e, 0.25) : k; });
  }
  /** Soft contact shade on whatever is already there. */
  shade(x, y, w, d, k = 90, z = 0) { for (let sy = Math.floor(this.oy + (x + y) / 2 - z) - 3; sy <= this.oy + (x + w + y + d) / 2 - z + 4; sy++) for (let sx = Math.floor(this.ox + x - y - d) - 5; sx <= this.ox + x + w - y + 7; sx++) { const a = sx + 0.5 - this.ox, b = 2 * (sy + 0.5 - this.oy + z), u = (a + b) / 2 - x, v = (b - a) / 2 - y, q = Math.max(-u, u - w, -v, v - d); if (q < 4 && sx >= 0 && sy >= 0 && sx < W && sy < H) { const i = sy * W + sx; if (this.c[i] >= 0 && !(this.clip && (a + b) / 2 > this.clip[2] - 0.5) && !(this.clip && (b - a) / 2 > this.clip[3] - 0.5)) this.c[i] = dk(this.c[i], (k / 255) * (q < 0 ? 1 : q < 2 ? 0.6 : 0.3)); } } }
  disc(sx, sy, rx, ry, c, n) { for (let y = Math.floor(-ry); y <= ry; y++) for (let x = Math.floor(-rx); x <= rx; x++) { const q = (x / rx) ** 2 + (y / ry) ** 2; if (q <= 1) this.put(sx + x, sy + y, typeof c === 'function' ? c(x / rx, y / ry) : c, n ?? [x / rx * 0.8, y / ry * 0.8]); } }
  /** A round form: a ball of leaves, a pot, a head of flour. */
  ball(x, y, z, r, c, ry = r) { const [a, b] = this.p(x, y, z); this.disc(a, b, r, ry, (u, v) => { const q = u * u + v * v; return q > 0.86 ? dk(c, 0.5) : u + v > 0.55 ? dk(c, 0.22) : u + v < -0.6 ? lt(c, 0.25) : c; }); }
  leaves(x, y, z, r, c, s = 1) { const [a, b] = this.p(x, y, z), blobs = [[0, 0, 1], [-0.6, 0.25, 0.62], [0.6, 0.25, 0.62], [-0.35, -0.5, 0.6], [0.4, -0.45, 0.58], [0, 0.45, 0.6]]; for (const [u, v, k] of blobs) this.disc(a + u * r, b + v * r + 1, r * k + 1, r * k + 1, dk(c, 0.55)); for (const [u, v, k] of blobs) this.disc(a + u * r, b + v * r, r * k, r * k, (p, q) => { const t = (v + q * k) * 0.7 + (u + p * k) * 0.35, h = hash(Math.round((u + p * k) * r / 2), Math.round((v + q * k) * r / 2), s); return t > 0.45 ? dk(c, h > 0.4 ? 0.32 : 0.2) : t > 0 ? (h > 0.8 ? lt(c, 0.12) : c) : h > 0.45 ? lt(c, 0.22) : c; }, [u * 0.5, v * 0.6 - 0.2]); }
  cyl(x, y, z, r, h, c, o = {}) { const [a, b] = this.p(x, y, z), ry = r / 2; for (let j = 0; j < h; j++) for (let i = -Math.floor(r); i <= r; i++) { const e = Math.sqrt(Math.max(0, 1 - (i / r) ** 2)) * ry, k = i / r; this.put(a + i, b + e - j, Math.abs(k) > 0.93 ? dk(c, 0.5) : k > 0.35 ? dk(c, 0.22) : k < -0.45 ? lt(c, 0.15) : c, [k * 0.8, 0.1]); } this.disc(a, b - h, r, ry, (u, v) => (u * u + v * v > 0.8 ? dk(o.rim ?? c, 0.35) : o.t ?? lt(c, 0.18)), N.top); }
  line(x0, y0, z0, x1, y1, z1, c, w = 1) { const [a, b] = this.p(x0, y0, z0), [e, f] = this.p(x1, y1, z1), n = Math.max(1, Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b)))); for (let i = 0; i <= n; i++) for (let j = 0; j < w; j++) this.put(a + ((e - a) * i) / n + j, b + ((f - b) * i) / n, c); }
}
