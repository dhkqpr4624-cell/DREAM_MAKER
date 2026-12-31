import { type ReactNode, useEffect, useState } from 'react';
import type { QAns, Question, Step } from '../types/index.ts';
import { NAME, QMAP, UNITS, sceneById } from '../systems/data.ts';
import { answerText, responseText } from '../systems/QuizSystem.ts';
import { useGame } from '../store/game.ts';
import { sound } from '../utils/audio.ts';
import { Btn, Face, Icon, Mark, PlaceView, Rich, useKeys } from './ui.tsx';
import { Figure } from './Figure.tsx';
import { artName } from '../art/places.ts';
import { seasonOf } from '../systems/CalendarSystem.ts';
/** One question on a sheet: used in the weekly activities and in evaluations. It only collects an answer; the rules live in Game.ts. */
export function Sheet({ q, last, submit, next, label, head }: { q: Question; last: QAns | null; submit: (v: unknown) => void; next: () => void; label: string; head?: ReactNode }) {
  const [v, setV] = useState<unknown>(null), blank = () => (q.t === 'order' ? [] : q.t === 'match' ? q.c!.map(() => -1) : q.t === 'choice' ? null : ''); useEffect(() => { setV(blank()); }, [q.id]);
  const fb = !!last, send = (x: unknown = v) => { if (!fb) submit(x); }, ready = q.t === 'choice' ? v !== null : q.t === 'order' ? Array.isArray(v) && v.length === q.c!.length : q.t === 'match' ? Array.isArray(v) && !v.includes(-1) : q.t === 'number' ? /\d/.test(String(v ?? '')) : !!String(v ?? '').trim();
  useKeys((k) => { if (fb) { if (k === 'Enter' || k === ' ') { sound('page'); next(); } return; } if (q.t === 'choice' && +k >= 1 && +k <= q.c!.length) { setV(+k - 1); send(+k - 1); } });
  return <div className="col" style={{ gap: 16, minHeight: 0, flex: 1 }}>
    <div className="row sb"><div className="row"><Icon id={q.s} k={2} /><b className="t36 b">{NAME[q.s]}</b><span className="dim">{UNITS[q.g][q.s][q.u] ?? q.u}</span>{q.src === 'teacher' && <span className="chip up">선생님 문제</span>}</div>{head}</div><div className="rule" />
    <div className="grow scroll col" style={{ gap: 18, padding: '4px 10px 8px 4px' }}><div className="q"><Rich t={q.q} /></div>{q.fig && <div className="c"><Figure f={q.fig} /></div>}
      {!last ? <><Input q={q} v={v} set={setV} onPick={send} onEnter={() => ready && send()} />{q.t !== 'choice' && <div className="r"><Btn cls="go t36" disabled={!ready} onClick={() => send()}>답 제출하기</Btn></div>}</>
        : <div className="col pop" style={{ gap: 14 }}><div className="row t48 b">{last.ok ? <span className="green">정답이에요!</span> : <span className="red">아쉬워요</span>}{last.w > 0 && last.w < 1 && <span className="dim" style={{ fontSize: 22 }}>전에 맞힌 문제예요</span>}</div>
          {!last.ok && <div className="ans"><span className="dim">내 답 </span><Rich t={responseText(q, last.v)} /></div>}<div className="ans b"><span className="dim">정답 </span><Rich t={answerText(q)} /></div><div className="card ans"><Rich t={q.e} /></div></div>}</div>
    {last && <div className="r"><Btn cls="go t36" k="Enter" sfx="page" onClick={next}>{label}</Btn></div>}</div>;
}
export function QuizView({ st }: { st: Extract<Step, { k: 'quiz' }> }) {
  const g = useGame((s) => s.g)!, go = useGame((s) => s.act), q = QMAP.get(st.qs[st.i])!, last = st.fb ? st.ans[st.ans.length - 1] : null, se = seasonOf(g.m);
  const submit = (x: unknown) => { go({ t: 'answer', v: x }); const a = useGame.getState().g?.step; if (a?.k === 'quiz') sound(a.ans[a.ans.length - 1]?.ok ? 'ok' : 'no'); };
  const bg = st.ctx === 'exam' ? 'classroom' : st.ctx === 'contest' ? 'stage' : st.ctx === 'scene' ? sceneById(st.scene!).bg : 'library';
  return <div className="abs" style={{ inset: 0 }}><PlaceView name={artName(bg, se)} sky={se} dim={0.4} />
    <div className="abs dark row" style={{ left: 40, top: 32, gap: 20 }}><b className="t36 b">{st.title}</b></div>
    <div className="abs dark row" style={{ right: 40, top: 32, gap: 8 }} aria-label={`${st.qs.length}문제 중 ${st.i + 1}번째`}>{st.qs.map((id, i) => i < st.ans.length ? <Mark key={id + i} ok={st.ans[i].ok} s={30} /> : <i key={id + i} style={{ width: 20, height: 20, margin: 5, borderRadius: '50%', border: '2.5px solid #c99a4a', background: i === st.i ? '#e8c574' : 'transparent' }} />)}<b className="num" style={{ marginLeft: 8 }}>{st.i + 1}/{st.qs.length}</b></div>
    <div className="abs" style={{ left: 6, bottom: 0 }}><Face look={g.look} ex={last ? (last.ok ? 'laugh' : 'worry') : 'think'} k={4} /></div>
    <div key={q.id + st.i} className="abs panel pop col" style={{ left: 520, top: 118, right: 60, height: 900 }}><Sheet q={q} last={last} submit={submit} next={() => go({ t: 'next' })} label={st.i + 1 < st.qs.length ? '다음 문제' : '결과 보기'} /></div></div>;
}
function Input({ q, v, set, onPick, onEnter }: { q: Question; v: unknown; set: (v: unknown) => void; onPick: (v: unknown) => void; onEnter: () => void }) {
  if (q.t === 'choice') { const long = q.c!.some((c) => c.length > 14); return <div style={{ display: 'grid', gridTemplateColumns: long ? '1fr' : '1fr 1fr', gap: 14 }} className="big">{q.c!.map((c, i) => <button key={i} className="card ans row" onMouseEnter={() => sound('hover')} onClick={() => onPick(i)}><span className="key" style={{ fontSize: 22, lineHeight: '34px', minWidth: 36 }}>{i + 1}</span><span className="grow"><Rich t={c} /></span></button>)}</div>; }
  if (q.t === 'order') { const a = (v as number[]) ?? []; if (!Array.isArray(a)) return null; return <div className="col"><div className="dim">순서대로 눌러 보세요. 다시 누르면 취소돼요.</div><div className="col" style={{ gap: 10 }}>{q.c!.map((c, i) => { const k = a.indexOf(i); return <button key={i} className={`card ans row ${k >= 0 ? 'on' : ''}`} onClick={() => { sound('click'); set(k >= 0 ? a.filter((x) => x !== i) : [...a, i]); }}><b className="gold" style={{ width: 40 }}>{k >= 0 ? k + 1 : '·'}</b><span>{c}</span></button>; })}</div></div>; }
  if (q.t === 'match') { const a = v as number[]; if (!Array.isArray(a)) return null; return <div className="col"><div className="dim">왼쪽에 어울리는 것을 오른쪽에서 고르세요.</div>{q.c!.map((l, i) => <div key={i} className="row ans" style={{ gap: 16, borderBottom: '1px solid #dcc79a', paddingBottom: 8 }}><b style={{ width: 260 }}>{l}</b><div className="row wrap grow">{q.r!.map((r, j) => <button key={j} className={`card ${a[i] === j ? 'on' : ''}`} style={{ padding: '6px 14px', opacity: a.includes(j) && a[i] !== j ? 0.45 : 1 }} onClick={() => { sound('click'); const b = a.map((x) => (x === j ? -1 : x)); b[i] = j; set(b); }}>{r}</button>)}</div></div>)}</div>; }
  return <div className="row"><input key={q.id} type="text" autoFocus className="t48" style={{ width: 520 }} value={String(v ?? '')} inputMode={q.t === 'number' && q.a.every((x) => /^[\d.]+$/.test(String(x))) ? 'decimal' : 'text'} placeholder={q.t === 'number' ? '숫자로 쓰세요' : '답을 쓰세요'} onChange={(e) => set(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.stopPropagation(); onEnter(); } }} aria-label="답" />{q.t === 'number' && <span className="dim">분수는 1/2처럼 써요</span>}</div>;
}
