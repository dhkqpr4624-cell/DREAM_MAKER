import type { Game, Here } from '../types/index.ts';
import type { Pose, Dir } from '../art/avatar.ts';
import type { Actor } from './PlaceView.tsx';
import { FRIENDS, NPCS, act } from '../systems/data.ts';
import { PLACES } from '../systems/Game.ts';
import { whoIsAt } from '../systems/RelationshipSystem.ts';
import { crew, freeSpot, seated, station } from '../art/stations.ts';
import { EXTRA, npcLook } from '../art/people.ts';
import { type Pt, art, toFloor, toPx } from '../art/places.ts';
const NAMED = new Set(NPCS.map((n) => n.id)), pal = (id: string) => (FRIENDS as string[]).includes(id);
/** Everyone at an activity, each at their own place and rhythm. A friend is only shown when that friend is really there this week. */
export function people(g: Game, id: string, n: string, who?: string, i = 0): Actor[] {
  const out = crew(id).flatMap(([w, x, y, dir, poses, wander], j): Actor[] => {
    let one = w; if (w === '@mate') { const m = g.mate ?? [...g.met].filter(pal).sort((a, b) => (g.aff as Record<string, number>)[b] - (g.aff as Record<string, number>)[a])[0]; one = m ?? 'k2'; }
    else if (pal(w) && w !== who) one = 'k' + ((j % 4) + 1);
    if (!EXTRA[one] && !NAMED.has(one)) return []; return [{ id: NAMED.has(one) ? one : one + j, look: npcLook(one), at: toPx(n, x, y), dir, pose: poses[0], poses, wander: !!wander, phase: ((j * 37 + id.length * 11) % 50) / 7 }];
  });
  if (who && !out.some((a) => a.id === who)) { const s = station(id, 0), p = freeSpot(n, [s.x, s.y], [...crew(id).map((c): [number, number] => [c[1], c[2]]), ...[1, 2, 3].map((k): [number, number] => { const t = station(id, k); return [t.x, t.y]; })]); out.push({ id: who, look: npcLook(who), at: toPx(n, ...p), dir: 'SW', pose: 'Idle', poses: ['Idle', 'Read', 'Think'], phase: 2 }); } void i;
  return out;
}
/** Who stands where at a town place. The visit screen and any talk there use the same list, so nobody jumps. */
export function placePeople(g: Game, loc: string, n: string): { id: string; at: Pt }[] {
  const p = PLACES.find((x) => x.id === loc)!, A = art(n), ids = [...(p.adult ? [p.adult] : []), ...whoIsAt(g, loc)];
  return ids.map((id, i) => ({ id, at: loc === 'school' && i === 0 ? A.npc[2] : A.npc[i] ?? ([A.spot[0] + 46 * (i % 2 ? 1 : -1), A.spot[1] + 16 + i * 6] as Pt) }));
}
const toward = (a: Pt, b: Pt): Dir => (b[0] >= a[0] ? (b[1] >= a[1] - 3 ? 'SE' : 'NE') : b[1] >= a[1] - 3 ? 'SW' : 'NW');
/** The same place, the same people and the player where they were: only who faces whom changes. */
export function stage(g: Game, h: Here, n: string, extra: string[], speaker: string, pose: Pose): Actor[] {
  let me: Pt, dir: Dir = 'SE', list: Actor[];
  if (h.act) { const s = station(h.act, h.i ?? 0); me = toPx(n, s.x, s.y); dir = s.dir; list = people(g, h.act, n, h.who || undefined); }
  else { me = art(n).spot; list = placePeople(g, h.loc!, n).map(({ id, at }, i): Actor => ({ id, look: npcLook(id), at, pose: 'Idle', poses: ['Idle', 'Nod'], phase: i * 2.1, dir: toward(at, me) })); }
  for (const w of extra) if (!list.some((a) => a.id === w)) { const f = freeSpot(n, toFloor(n, me), list.map((a) => toFloor(n, a.at))); list.push({ id: w, look: npcLook(w), at: toPx(n, ...f), pose: 'Idle', dir: 'SW' }); }
  const f = list.find((a) => a.id === (h.who || extra[0])); if (f) { dir = toward(me, f.at); const sits = seated(f.pose); f.poses = undefined; if (sits) f.pose = speaker === f.id ? 'SitTalk' : 'Sit'; else { f.dir = toward(f.at, me); f.pose = speaker === f.id ? pose : 'Idle'; } }
  const seat = h.act && ['Read', 'Write', 'Think', 'Type', 'SitTalk', 'Sit', 'Relax'].includes(station(h.act, h.i ?? 0).pose);
  return [{ id: 'me', look: g.look, at: me, dir: seat ? station(h.act!, h.i ?? 0).dir : dir, pose: seat ? (speaker === 'me' ? 'SitTalk' : 'Sit') : speaker === 'me' ? pose : 'Idle', point: !!h.act }, ...list];
}
export const sceneOf = (h: Here) => (h.act ? act(h.act).scene : PLACES.find((p) => p.id === h.loc)!.scene);
