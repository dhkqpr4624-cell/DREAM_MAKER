import { useEffect, useRef, useState } from 'react';
import type { Step } from '../types/index.ts';
import { useGame } from '../store/game.ts';
import { act } from '../systems/data.ts';
import { seasonOf } from '../systems/CalendarSystem.ts';
import { levelOf } from '../systems/ConditionSystem.ts';
import { reaction, station } from '../art/stations.ts';
import { people } from '../components/people.ts';
import { artName, toPx } from '../art/places.ts';
import { music, sound } from '../utils/audio.ts';
import { type Actor, Btn, Doll, Icon, Mark, PlaceView, useKeys } from '../components/ui.tsx';
import MISSION from '../data/missions.json';
const DAY = ['월', '화', '수', '목', '금'];
/** The exercise week. A small stretch to do in the real classroom, if one likes, while the five days pass. The days were settled by the rules on Monday (see `roll`): doing the mission, or leaving it out, never changes them, and nobody checks. */
export function MissionWeek({ st }: { st: Extract<Step, { k: 'act' }> }) {
  const g = useGame((s) => s.g)!, go = useGame((s) => s.act), paused = useGame((s) => s.paused || s.guiding), pause = useGame((s) => s.pause), a = act(st.act), n = artName(a.scene, seasonOf(g.m)), M = MISSION.find((m) => m.id === st.mission) ?? MISSION[0], N = st.days.length;
  const [phase, setPhase] = useState<'how' | 'ready' | 'start' | 'count' | 'end'>(st.res.length >= N ? 'end' : 'how'), [t, setT] = useState((M.sec * st.res.length) / N), quick = useRef(false), shown = st.res.length, left = Math.max(0, Math.ceil(M.sec - t)), tired = levelOf(g.energy, g.stress).id !== 'ok';
  useEffect(() => music('day'), []);
  /** Opens the next day: decided and saved by the rules, then its energy is spent. */
  const day = () => { const s = useGame.getState().g?.step; if (s?.k !== 'act' || s.res.length >= s.days.length) return; go({ t: 'go' }); const x = useGame.getState().g?.step; if (x?.k === 'act') { sound(x.res[x.res.length - 1] === 1 ? 'yes' : x.res[x.res.length - 1] === 2 ? 'rest' : 'miss'); if (x.fb) go({ t: 'next' }); } };
  useEffect(() => { if (paused) return; const at = (ms: number, f: () => void) => { const id = setTimeout(f, ms); return () => clearTimeout(id); };
    if (phase === 'ready') return at(1300, () => { sound('event'); setPhase('start'); }); if (phase === 'start') return at(900, () => setPhase('count')); if (phase === 'end') return at(quick.current ? 900 : 1500, () => go({ t: 'go' }));
    if (phase === 'count') { if (quick.current) return at(330, () => { day(); if ((useGame.getState().g?.step as typeof st | null)?.res?.length === N) setPhase('end'); else setT((x) => x + 0.001); });
      const id = setInterval(() => setT((x) => Math.min(M.sec, x + 0.1)), 100); return () => clearInterval(id); }
  }, [phase, paused, phase === 'count' && quick.current ? t : 0]);
  useEffect(() => { if (phase !== 'count' || quick.current) return; if (shown < N && t >= ((shown + 1) * M.sec) / N - 0.05) day(); else if (shown >= N) { sound('good'); setPhase('end'); } }, [t, shown, phase]);
  useEffect(() => { if (phase === 'count' && !quick.current && left > 0 && left <= 3) sound('click'); }, [left]);
  const start = () => { sound('ok'); setPhase('ready'); }, skip = () => { sound('page'); quick.current = true; setPhase('count'); setT((x) => x + 0.001); };
  useKeys((k) => { if (phase === 'how') { if (k === 'Enter' || k === ' ') start(); else if (k === 's' || k === 'S') skip(); } });
  const last = shown ? st.res[shown - 1] : -1, i = Math.min(4, Math.max(0, shown - (last >= 0 && phase !== 'how' ? 1 : 0))), here = station(st.act, i), me: Actor = { id: 'me', look: g.look, pose: phase === 'how' || phase === 'ready' ? 'Idle' : last < 0 ? here.pose : last === 2 ? 'Idle' : reaction(st.act, i, last === 1), dir: here.dir, at: toPx(n, here.x, here.y), point: true };
  const R = 150, C = 2 * Math.PI * R, big = phase === 'count' && !quick.current;
  return <div className="abs" style={{ inset: 0 }}><PlaceView name={n} sky={seasonOf(g.m)} rate={paused ? 0 : 1} actors={[me, ...people(g, st.act, n, st.who)]} dim={0.18} />
    <div className="abs dark row" style={{ left: 28, top: 24, gap: 16 }}><Icon id={st.act} k={2} /><div><b className="t36 b" style={{ fontSize: 34 }}>{a.name}</b><div className="dim">{st.w + 1}주</div></div></div>
    <div className="abs panel pop c col" data-mission={phase} role="group" aria-label="운동 미션" style={{ left: 410, width: 1100, top: 120, height: 640, gap: 14, alignItems: 'center', justifyContent: 'center', padding: '14px 40px 18px' }}>
      {phase === 'how' ? <><div className="gold ti" style={{ fontSize: 30 }}>{shown ? '이어서 하는 운동 미션' : '이번 주 운동 미션'}</div><b className="ti" style={{ fontSize: 72, lineHeight: '96px' }}>{M.name}</b><div style={{ fontSize: 36, lineHeight: '54px', maxWidth: 940 }}>{M.how}</div><div className="card" style={{ fontSize: 27, lineHeight: '40px' }}><b>앉아서 할 때</b> {M.seat}</div><div className="dim" style={{ fontSize: 24, lineHeight: '36px' }}>{M.sec}초 동안 천천히, 편한 만큼만 해요. 몸이 불편하면 건너뛰어도 괜찮아요.<br />미션을 하든 건너뛰든 운동 결과는 똑같아요.</div>
          <div className="row" style={{ gap: 20 }}>{tired && st.cost && shown < N && <Btn cls="t36" sfx="rest" onClick={() => { go({ t: 'restNow' }); skip(); }}>이번 주는 쉬기</Btn>}<Btn cls="t36" k="S" sfx="" onClick={skip}>미션 건너뛰기</Btn><Btn cls="go t48" k="Enter" sfx="" onClick={start}>시작하기</Btn></div></>
        : phase === 'ready' || phase === 'start' ? <><b className="ti pop" key={phase} role="status" style={{ fontSize: 150, lineHeight: '200px', color: phase === 'start' ? '#b2502e' : '#2b7f7a' }}>{phase === 'ready' ? '준비' : '시작!'}</b><div className="t48">{M.name}</div></>
        : <><b className="ti" style={{ fontSize: 48, lineHeight: '64px' }}>{phase === 'end' ? '이번 주 운동 끝!' : M.name}</b><div className="row" style={{ gap: 60, alignItems: 'center' }}><Doll key={phase === 'end' ? 'w' : 'd' + shown} look={g.look} pose={phase === 'end' ? 'Win' : last < 0 ? here.pose : last === 2 ? 'Idle' : reaction(st.act, i, last === 1)} k={5} /><div className="rel" style={{ width: 360, height: 360 }}><svg width="360" height="360" viewBox="0 0 360 360" aria-hidden="true"><circle cx="180" cy="180" r={R} fill="#fffaf0" stroke="#e6d4ac" strokeWidth="26" /><circle cx="180" cy="180" r={R} fill="none" stroke="#2b7f7a" strokeWidth="26" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={big ? C * (t / M.sec) : phase === 'end' ? C : C * (shown / N)} transform="rotate(-90 180 180)" /></svg><div role="timer" aria-label={`${left}초 남음`} className="abs num ti" style={{ inset: 0, display: 'grid', placeItems: 'center', fontSize: big ? 150 : 60 }}>{big ? left : phase === 'end' ? '끝!' : `${shown}/${N}`}</div></div></div><div style={{ fontSize: 30, lineHeight: '44px' }}>{phase === 'end' ? '숨을 고르고 물을 한 모금 마셔요.' : big ? M.how : '다섯 날의 결과를 보고 있어요.'}</div></>}
    </div>
    <div className="abs row" style={{ left: 410, width: 1100, bottom: 60, justifyContent: 'center' }}><div data-tut="ox" className="dark" style={{ padding: '6px 14px' }}><div className="ox five" role="img" aria-label={`${N}일 가운데 ${shown}일 지남, ${st.res.filter((x) => x === 1).length}일 성공`}>{[...st.days].map((d, k) => <div key={k} className={`o ${d === 'r' ? 'rest' : k < shown ? (st.res[k] ? 'ok' : 'no') : k === shown && phase === 'count' ? 'now' : ''}`}>{d === 'r' ? <Icon id="rs_home" k={2} t="휴식" /> : k < shown ? <Mark ok={!!st.res[k]} /> : <span className="ti" style={{ color: '#a98d62' }}>{DAY[k]}</span>}</div>)}</div></div></div>
    {phase === 'count' && !quick.current && <div className="abs row" style={{ right: 28, bottom: 26, gap: 10 }}><Btn onClick={() => pause(!paused)}>{paused ? '계속' : '멈춤'}</Btn><Btn sfx="" onClick={skip}>건너뛰기</Btn></div>}</div>;
}
