import type { Config, Game, Question } from '../types/index.ts';
import { CONFIG, VERSION, heal } from './Game.ts';
import { CAREERS, newUnits, isYear, setTeacherBank } from './data.ts';
import { studies } from './YearSystem.ts';
const K = 'dreammaker.';
export interface Global { endings: Record<string, { n: number; at: number; name: string }>; bgm: number; sfx: number; speed: number; cfg: Config; bank: Question[]; last: number; /** Settings written since version 5: before that the stored length was only the old default. */ v5?: boolean; /** Unit codes follow the order of version 7. */ v7?: boolean; calm?: boolean }
const mem = new Map<string, string>();
/** Falls back to memory when the browser blocks storage, so the game still runs. */
const get = (k: string) => { try { return localStorage.getItem(K + k); } catch { return mem.get(k) ?? null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(K + k, v); return true; } catch { mem.set(k, v); return false; } };
const del = (k: string) => { try { localStorage.removeItem(K + k); } catch { mem.delete(k); } };
export function valid(x: unknown): x is Game {
  const g = x as Game;
  return !!g && typeof g === 'object' && typeof g.v === 'number' && g.v <= VERSION && typeof g.name === 'string' && !!g.look && !!g.ac && typeof g.ac.math === 'number'
    && !!g.life && Number.isInteger(g.m) && g.m >= 0 && g.m < 36 && Array.isArray(g.slots) && g.slots.length === 4 && typeof g.hist === 'object';
}
const parse = (s: string | null): Game | null => { try { const g = JSON.parse(s ?? 'null'); return valid(g) ? heal(g) : null; } catch { return null; } };
export function save(slot: number, g: Game): boolean {
  const old = get('save' + slot);
  if (old && parseOk(old)) set('back' + slot, old);
  return set('save' + slot, JSON.stringify({ ...g, at: Date.now() }));
}
const parseOk = (s: string) => s.length > 50 && s.endsWith('}');
/** Reads a slot; a damaged save is replaced by the copy kept from the step before. */
export function load(slot: number): { g: Game | null; recovered: boolean; broken: boolean } {
  const raw = get('save' + slot), g = parse(raw);
  if (g) return { g, recovered: false, broken: false };
  const b = raw ? parse(get('back' + slot)) : null;
  return { g: b, recovered: !!b, broken: !!raw && !b };
}
export const erase = (slot: number) => { del('save' + slot); del('back' + slot); };
export function loadGlobal(): Global {
  const d: Global = { endings: {}, bgm: 0.5, sfx: 0.7, speed: 1, cfg: CONFIG, bank: [], last: 0 };
  try { const x = JSON.parse(get('global') ?? '{}'); const r = { ...d, ...x, cfg: { ...CONFIG, ...x.cfg, ...(x.v5 ? {} : { months: 24 }), begin: 3 }, v5: true, v7: true } as Global; if (!x.v7) r.cfg.off = newUnits(r.cfg.off ?? []); r.bank = (r.bank ?? []).map((q) => ({ ...q, g: q.g ?? 5 })).filter(validQ); setTeacherBank(r.bank); return r; } catch { return d; }
}
export const saveGlobal = (x: Global) => set('global', JSON.stringify(x));
export function unlock(x: Global, id: string, name: string): Global {
  if (!CAREERS.some((c) => c.id === id)) return x;
  const e = x.endings[id];
  return { ...x, endings: { ...x.endings, [id]: { n: (e?.n ?? 0) + 1, at: e?.at ?? Date.now(), name: e?.name ?? name } } };
}
export function validQ(q: unknown): q is Question {
  const x = q as Question;
  if (!x || typeof x.id !== 'string' || !['korean', 'math', 'social', 'science', 'english', 'practical', 'music', 'art'].includes(x.s) || typeof x.q !== 'string' || !Array.isArray(x.a) || !x.a.length || typeof x.u !== 'string' || !isYear(x.g) || !studies(x.g, x.s)) return false;
  if (x.t === 'choice') return Array.isArray(x.c) && x.c.length >= 2 && Number.isInteger(x.a[0]) && !!x.c[x.a[0] as number];
  if (x.t === 'order') return Array.isArray(x.c) && x.a.length === x.c.length;
  if (x.t === 'match') return Array.isArray(x.c) && Array.isArray(x.r) && x.a.length === x.c.length;
  return x.t === 'short' || x.t === 'number';
}
