// Runs in a browser: takes a painted place and lets Pixelcore light it. window.go(id, season) -> PNG data URL.
import { createApp, bakeScene, Z, hexToLinear } from './engine/pixelcore.js';
import { build, blocks, furni, town, W, H } from './scenes.js';
const ENVS = {
  room: { a: [0.7, 0.68, 0.72], sun: 0.42, c: [1, 0.95, 0.84], k: 1 }, bright: { a: [0.6, 0.59, 0.63], sun: 0.36, c: [1, 0.95, 0.86], k: 0.8 }, dim: { a: [0.6, 0.57, 0.7], sun: 0.24, c: [0.9, 0.85, 1], k: 1.5 }, night: { a: [0.62, 0.66, 0.85], sun: 0.18, c: [0.7, 0.8, 1], k: 1.6 }, dusk: { a: [0.4, 0.33, 0.52], sun: 0.42, c: [1, 0.6, 0.42], k: 1.9 },
  spring: { a: [0.68, 0.67, 0.72], sun: 0.52, c: [1, 0.96, 0.88], k: 1 }, summer: { a: [0.68, 0.7, 0.72], sun: 0.6, c: [1, 0.98, 0.86], k: 1 }, fall: { a: [0.68, 0.63, 0.66], sun: 0.55, c: [1, 0.88, 0.7], k: 1 }, winter: { a: [0.72, 0.75, 0.84], sun: 0.36, c: [0.94, 0.97, 1], k: 1 },
};
let lights = [];
const app = await createApp({ canvas: document.getElementById('view'), width: W, height: H, initial: 'main', input: false, scenes: { main: () => ({ camera: { x: 0, y: 0 }, enter() {}, render(r) { for (const l of lights) r.addLight(l); } }) } });
app.renderer.setQuality?.('low'); 
window.go = async (id, se) => {
  const g = id.startsWith('f:') ? furni(id.slice(2)) : id === 'town' ? town(se === 'dusk' ? 'summer' : se, se === 'dusk') : build(id, se), e = ENVS[g.env] ?? ENVS.room;
  const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'room', z: Z.SURFACE, parallax: 1 }], stages: [{ name: 'paint', paint(ctx) {
    const b = ctx.layers.room; b.brush({ z: Z.SURFACE, occ: 0, ztest: false });
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (g.c[i] < 0) continue; b.brush({ nx: g.nx[i], ny: g.ny[i], emis: g.em[i] }); b.put(x, y, g.c[i]); }
  } }] });
  app.renderer.setEnvironment({ palette: null, sky: { top: [0, 0, 0], bottom: [0, 0, 0] }, ambient: { near: e.a, far: e.a, form: 0.16 }, sun: { dir: [0.5, 0.86], intensity: e.sun, color: e.c, wrap: 0.95, face: 0.7, shadowStrength: 0, cast: { dist: 0 } }, litClamp: 1.25, gi: { enabled: false, intensity: 0 }, fog: { density: 0 }, bloom: { threshold: 1.05, intensity: 0.9, radius: 6 }, lights: { dither: 0, wobble: 0, breath: 0, budget: 40, shadow: 0, shadowMin: 1 }, grade: { dither: 0, shoulder: 0.8, saturation: 1.05 } });
  lights = g.lights.map((l) => ({ x: l.x, y: l.y, color: hexToLinear(l.color), intensity: l.k * e.k * 0.42, radius: l.radius, kind: 'point', soft: true, important: true }));
  app.setLayers(baked.layers);
  const url = window.__px.capture('final', 1), img = new Image(); img.src = url; await img.decode();
  const cut = (keep) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, W, H); let n = 0; for (let i = 0; i < W * H; i++) if (keep(i)) { d.data[i * 4 + 3] = 255; n++; } else d.data.fill(0, i * 4, i * 4 + 4); x.putImageData(d, 0, 0); return n ? c.toDataURL('image/png') : null; };
  const depth = (g) => { let any = 0; for (const v of g.fr) if (v) { any = 1; break; } if (!any) return null; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), d = x.createImageData(W, H); for (let i = 0; i < W * H; i++) { d.data.fill(g.fr[i], i * 4, i * 4 + 3); d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return c.toDataURL('image/png'); };
  return { full: cut((i) => g.c[i] >= 0), depth: depth(g), oy: g.oy, spot: g.spot, npc: g.npc, spots: g.spots, b: id.startsWith('f:') || id === 'town' ? null : blocks(id) };
};
window.ready = true;
