import type { Activity, Game, NpcId } from '../types/index.ts';
import { FRIENDS, npc } from '../systems/data.ts';
import { companion } from '../systems/RelationshipSystem.ts';
import { npcLook } from '../art/people.ts';
import { Face } from './ui.tsx';
/** Who may turn up in this week's activity. The same rule decides it when the week begins. Home is never visited. */
export function maybe(g: Game, a: Activity, w: number): NpcId[] {
  if (a.id === 'rs_home') return []; const c = companion(g, a, w); if (c) return [c];
  if (!a.friend) return []; const m = g.mate ?? FRIENDS.filter((f) => g.met.includes(f)).sort((x, y) => g.aff[y] - g.aff[x])[0]; return m ? [m] : [];
}
const label = (g: Game, ids: string[]) => ids.map((f) => (g.met.includes(f) ? npc(f).name : '아직 모르는 누군가')).join(', ');
/** Round badges: a face for somebody known, a golden question mark for somebody not met yet. Nothing about a stranger is given away. */
export function Who({ g, ids, s = 58, when = '', style }: { g: Game; ids: string[]; s?: number; when?: string; style?: React.CSSProperties }) {
  if (!ids.length) return null; const show = ids.length > 3 ? ids.slice(0, 2) : ids, more = ids.length - show.length, t = `${when}만날 수도 있어요: ${label(g, ids)}`;
  return <span className="who" role="img" aria-label={t} title={t} style={style}>{show.map((f, i) => g.met.includes(f) ? <span key={f} className="wb" data-who={f} style={{ width: s, height: s }}><Face look={npcLook(f)} ex="happy" k={1} style={{ position: 'absolute', left: Math.round((s - 6 - 128) / 2), top: -20 }} /></span> : <span key={'u' + i} className="wb un" data-who="?" style={{ width: s, height: s, fontSize: s * 0.62, lineHeight: `${s - 6}px` }}>?</span>)}{more > 0 && <span className="wb un" style={{ width: s, height: s, fontSize: s * 0.4, lineHeight: `${s - 6}px` }}>+{more}</span>}</span>;
}
