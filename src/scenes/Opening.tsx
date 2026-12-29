import { useEffect, useMemo, useState } from 'react';
import type { Expr } from '../types/index.ts';
import { useGame } from '../store/game.ts';
import { sceneById } from '../systems/data.ts';
import { crew } from '../art/stations.ts';
import { EXTRA, npcLook } from '../art/people.ts';
import { art, toPx } from '../art/places.ts';
import { DEFAULT_LOOK } from '../art/look.ts';
import { sound } from '../utils/audio.ts';
import { type Actor, Btn, Face, Icon, PlaceView, Typed, useKeys } from '../components/ui.tsx';
import { Logo } from './Title.tsx';
const NAMES: Record<string, string> = { jihyun: '담임 선생님', kidA: '학생 A', kidB: '학생 B' };
/** Before a face has been chosen: a classroom, a question, a window. Then the title. */
export function Opening() {
  const go = useGame((s) => s.go), lines = useMemo(() => sceneById('v3_S00').s.flatMap((x) => ('l' in x ? [x.l] : [])), []), [i, setI] = useState(0), [typed, setTyped] = useState(false), title = i >= lines.length, [who, ex, text] = lines[Math.min(i, lines.length - 1)] as [string, Expr, string], n = 'classroom', bell = lines.map((l) => l[0]).lastIndexOf('-'), after = i >= bell;
  const next = () => { if (title) return; if (!typed) { setTyped(true); return; } sound(i + 1 === lines.length ? 'fanfare' : 'click'); setTyped(false); setI(i + 1); };
  useEffect(() => setTyped(false), [i]); useKeys((k) => { if (k === 'Escape') setI(lines.length); else if (k === 'Enter' || k === ' ') { if (title) go('create'); else next(); } });
  const kids: Actor[] = crew('st_math').filter(([w]) => EXTRA[w] && w !== 'jihyun').slice(0, after ? 1 : 9).map(([w, x, y, , poses], j) => ({ id: w, look: npcLook(w), at: toPx(n, x, y), dir: 'NE', pose: 'Sit', poses: after ? ['Read', 'Write'] : ['Sit', ...poses], phase: j * 1.7 }));
  const me: Actor = after ? { id: 'me', look: DEFAULT_LOOK, at: toPx(n, 24, 84), dir: 'NW', pose: 'Idle' } : { id: 'me', look: DEFAULT_LOOK, at: toPx(n, 77, 121), dir: 'NE', pose: 'Sit', poses: ['Sit', 'Think'] };
  const cast: Actor[] = [...(after ? [] : [{ id: 'jihyun', look: npcLook('jihyun'), at: art(n).npc[2], dir: 'SW' as const, pose: 'Talk', poses: ['Talk', 'Nod', 'Point'] }]), me, ...kids];
  return <div className="abs" style={{ inset: 0 }} onClick={next}><PlaceView name={n} sky="spring" vfx={after ? 'petal' : 'dust'} actors={cast} k={title || after ? 4 : 3} focus={after ? [262, 128] : undefined} />
    {!title && <><div className="abs" style={{ right: 32, top: 28, zIndex: 5 }} onClick={(e) => e.stopPropagation()}><Btn onClick={() => setI(lines.length)}>건너뛰기</Btn></div>{who === 'jihyun' && <div className="abs" style={{ right: 40, bottom: 214 }}><Face look={npcLook('jihyun')} ex={ex} k={5} /></div>}
      <div className="abs panel" style={{ left: 60, right: 60, bottom: 40, height: 220, cursor: 'pointer' }}>{NAMES[who] && <div className="abs name" style={{ right: 24, top: -56 }}>{NAMES[who]}</div>}<div style={{ fontSize: 36, lineHeight: '56px', padding: '8px 14px 0', color: who === '-' ? '#7d6455' : undefined }}><Typed key={i} t={text} fast={typed} onDone={() => setTyped(true)} /></div>{typed && <div className="abs blink" style={{ right: 20, bottom: 6 }}><Icon id="arrow" k={2} /></div>}</div></>}
    {title && <div className="abs col c" style={{ inset: 0, background: 'radial-gradient(ellipse at 50% 42%, rgba(34,26,44,.74), rgba(34,26,44,.38) 72%)', justifyContent: 'center', alignItems: 'center', gap: 60 }}><div className="white" /><div className="reveal"><Logo k={1.15} /></div><Btn cls="go t48 fade" k="Enter" sfx="ok" onClick={() => go('create')}>나의 이야기 시작하기</Btn></div>}<div className="wipe" /></div>;
}
