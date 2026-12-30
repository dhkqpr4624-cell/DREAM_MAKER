import { useState } from 'react';
import type { Step } from '../types/index.ts';
import { useGame } from '../store/game.ts';
import { career } from '../systems/data.ts';
import { score } from '../systems/CareerSystem.ts';
import { adultLook } from '../art/people.ts';
import { sound } from '../utils/audio.ts';
import { Btn, Face, Icon, PlaceView, Window } from '../components/ui.tsx';
import { FitBox, Lacks, NeedList, Note, StageTag } from '../components/Career.tsx';
/** Graduation. Every path that is fully prepared is laid out, and the player decides; nothing is chosen for them. */
export function FutureView({ st }: { st: Extract<Step, { k: 'future' }> }) {
  const g = useGame((s) => s.g)!, go = useGame((s) => s.act), [id, setId] = useState(st.list.includes(g.wish) ? g.wish : st.list[0] ?? 'none'), c = career(id), ok = st.list.includes(id) || id === 'none';
  const Card = ({ x, off }: { x: string; off?: boolean }) => <button data-career={x} aria-pressed={id === x} className={`card row ${id === x ? 'on' : ''}`} style={{ gap: 12, opacity: off ? 0.86 : 1 }} onClick={() => { sound('click'); setId(x); }}>{g.wish === x && <Icon id="star" k={1} />}<b className="grow" style={{ textAlign: 'left', fontSize: 28 }}>{x === 'none' ? '아직 더 찾아볼래요' : career(x).name}</b>{x !== 'none' && (off ? <StageTag g={g} c={career(x)} /> : <span className="num">{score(g, career(x)).total.toFixed(1)}점</span>)}</button>;
  return <div className="abs" style={{ inset: 0 }}><PlaceView name="classroom" sky="spring" vfx="petal" dim={0.35} /><Window title={`${g.name}의 졸업, 다음 이야기를 골라요`} icon="career" w={1800} h={1030} foot={<div className="row sb"><Note /><Btn cls="go t48" disabled={!ok} sfx="fanfare" onClick={() => go({ t: 'career', id })}>{!ok ? '아직 준비가 더 필요해요' : id === 'none' ? '조금 더 찾아보기로 하기' : `${c.name}의 길로 가기`}</Btn></div>}>
    <div className="row" style={{ alignItems: 'flex-start', gap: 28 }}><div className="col" style={{ width: 600, gap: 10 }}><b className="head">준비를 마친 길 {st.list.length}가지</b>{st.list.length ? st.list.map((x) => <Card key={x} x={x} />) : <div className="card">이번에는 준비를 모두 마친 직업이 없어요. 괜찮아요. 찾아보는 시간도 어엿한 한 걸음이에요.</div>}<Card x="none" /><b className="head" style={{ marginTop: 8 }}>가까웠던 길</b>{st.near.map((x) => <Card key={x} x={x} off />)}</div>
      <div className="col grow" style={{ gap: 14 }}><div className="row" style={{ gap: 22, alignItems: 'flex-start' }}><div className="dark" style={{ padding: 0 }}><Face look={adultLook(g, id)} ex="happy" k={2} /></div><div className="col grow" style={{ gap: 8 }}><b className="t48">{id === 'none' ? '아직 찾는 중' : c.name}</b><div className="t36" style={{ fontSize: 29, lineHeight: '42px' }}>{id === 'none' ? '한 가지로 정하지 않고, 해 본 일을 떠올리며 천천히 찾아가요. 지금까지의 시간이 어느 쪽에 가까웠는지에 따라 이야기가 달라져요.' : c.desc}</div>{!ok && <div className="card red" data-lack={id}>더 필요했던 것: <Lacks g={g} c={c} /></div>}</div></div>{id !== 'none' && <><NeedList g={g} c={c} /><FitBox g={g} c={c} /></>}</div></div></Window></div>;
}
