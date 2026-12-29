import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Cat } from '../types/index.ts';
import { ACT } from '../systems/data.ts';
import { TUTORIALS } from '../systems/Game.ts';
import { nextGuide } from '../systems/GuideRules.ts';
import { useGame } from '../store/game.ts';
import { sound } from '../utils/audio.ts';
import { Btn, Face } from './ui.tsx';
type R = { x: number; y: number; w: number; h: number };
const EDGE = 14, apart = (a: R, b: R) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
const shared = (a: R, b: R) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** Somewhere near the marked places, but never on top of them while there is room anywhere else. */
function seat(rs: R[], w: number, h: number): { x: number; y: number; over: number } {
  const u = rs.length ? { x: Math.min(...rs.map((r) => r.x)), y: Math.min(...rs.map((r) => r.y)), r: Math.max(...rs.map((r) => r.x + r.w)), b: Math.max(...rs.map((r) => r.y + r.h)) } : { x: 960, y: 540, r: 960, b: 540 }, cx = Math.max(EDGE, Math.min(1920 - w - EDGE, (u.x + u.r) / 2 - w / 2)), cy = Math.max(EDGE, Math.min(1080 - h - EDGE, (u.y + u.b) / 2 - h / 2));
  const spots = [[cx, u.b + 24], [cx, u.y - h - 24], [u.x - w - 24, cy], [u.r + 24, cy], [cx, 1080 - h - EDGE], [cx, EDGE], [EDGE, 1080 - h - EDGE], [1920 - w - EDGE, 1080 - h - EDGE], [EDGE, EDGE], [1920 - w - EDGE, EDGE]].map(([x, y]) => ({ x: Math.max(EDGE, Math.min(1920 - w - EDGE, x)), y: Math.max(EDGE, Math.min(1080 - h - EDGE, y)) }));
  if (!rs.length) return { x: (1920 - w) / 2, y: 660, over: 0 }; const cost = (p: { x: number; y: number }) => rs.reduce((t, r) => t + shared({ ...p, w, h }, r), 0), free = spots.find((p) => rs.every((r) => apart({ ...p, w, h }, r))); if (free) return { ...free, over: 0 };
  const best = [...spots].sort((a, b) => cost(a) - cost(b))[0]; return { ...best, over: cost(best) };
}
/** The dimmed screen with one or two controls left bright. Shown only while nothing is being asked, so it never interrupts a question. The step is part of the save. */
export function Guide({ screen }: { screen: string }) {
  const g = useGame((s) => s.g), full = useGame((s) => s.full), act = useGame((s) => s.act), set = useGame.setState, st = g?.step, busy = !g || (st?.k === 'act' && (st.ask || st.fb)) || st?.k === 'quiz', t = busy ? undefined : nextGuide(g!, screen, full), i = t && g?.tut.at?.id === t.id ? Math.min(g.tut.at.i, t.steps.length - 1) : 0, s = t?.steps[i], [rs, setRs] = useState<R[]>([]), box = useRef<HTMLDivElement>(null), [size, setSize] = useState<[number, number]>([1010, 250]);
  const setI = (n: number) => t && act({ t: 'tutAt', id: t.id, i: n });
  // The week this step asks for holds an activity of the right kind.
  const filled = !!g && s?.act === 'assign' && !!g.draft?.[s.week!] && ACT.find((a) => a.id === g.draft![s.week!])?.cat === s.cat, was = useRef('');
  useEffect(() => { set({ guiding: !!t }); return () => set({ guiding: false }); }, [!!t]);
  useEffect(() => { set({ lesson: s?.cat ? { cat: s.cat as Cat, week: s.week, assign: s.act === 'assign' } : null }); return () => set({ lesson: null }); }, [s]);
  useEffect(() => {
    if (!s) return; let last = ''; const look = () => { const b = document.getElementById('stage')!.getBoundingClientRect(), k = b.width / 1920, l = [s.at, s.at2].flatMap((at): R[] => { const q = at && document.querySelector(`[data-tut="${at}"]`)?.getBoundingClientRect(); return q && q.width ? [{ x: (q.left - b.left) / k - 8, y: (q.top - b.top) / k - 8, w: q.width / k + 16, h: q.height / k + 16 }] : []; }), key = JSON.stringify(l.map((r) => [r.x, r.y, r.w, r.h].map(Math.round))); if (key !== last) { last = key; setRs(l); } };
    setRs([]); look(); const id = setInterval(look, 120); return () => clearInterval(id);
  }, [s]);
  const end = !!t && i >= t.steps.length - 1, fwd = () => { if (!t) return; if (end) act({ t: 'tut', id: t.id }); else setI(i + 1); }, need = (s?.act === 'click' && rs.length > 0) || (s?.act === 'assign' && !filled);
  // A lesson moves on only when something has really been put into the week.
  useEffect(() => { const now = JSON.stringify([s?.t, g?.draft]); if (s?.act === 'assign' && filled && was.current && was.current !== now && JSON.parse(was.current)[0] === s.t) { was.current = ''; const id = setTimeout(fwd, 350); return () => clearTimeout(id); } was.current = now; }, [s, g?.draft]);
  useEffect(() => {
    if (!t || !s) return; const inside = (el: HTMLElement) => (s.act === 'assign' ? !!el.closest('[data-act]') : s.act === 'click' && !!el.closest(`[data-tut="${s.at}"]`));
    // A required step moves on when the real control is used, and nothing else reacts until then.
    const click = (e: MouseEvent) => { const el = e.target as HTMLElement; if (el.closest('.guide')) return; if (inside(el) && el.closest('button,[role=button]')) { if (s.act === 'click') fwd(); return; } e.stopPropagation(); e.preventDefault(); };
    const key = (e: KeyboardEvent) => { const el = e.target as HTMLElement, mine = !!el.closest?.('.guide') || (!!el.closest && inside(el)); if (e.key === 'Tab') return; if (e.key === 'ArrowLeft' && i > 0) setI(i - 1); else if (!need && !mine && ['Enter', ' ', 'ArrowRight'].includes(e.key)) { sound('page'); fwd(); } else if (mine && ['Enter', ' '].includes(e.key)) return; e.stopPropagation(); e.preventDefault(); };
    addEventListener('click', click, true); addEventListener('keydown', key, true); return () => { removeEventListener('click', click, true); removeEventListener('keydown', key, true); };
  });
  // Over a tall target there is only a strip left, so the box becomes wide and low.
  const tall = rs.some((r) => r.h > 560 && r.w > 900), w = tall ? 1500 : 1010;
  useLayoutEffect(() => { const b = box.current; if (b && (b.offsetWidth !== size[0] || b.offsetHeight !== size[1])) setSize([b.offsetWidth, b.offsetHeight]); });
  if (!t || !s || !g) return null;
  const p = seat(rs, w, size[1]), holes = rs.map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}z`).join(''), active = s.act === 'click' || s.act === 'assign';
  return <div className="guide" role="dialog" aria-label={`도움말: ${t.title}`}><svg className="abs" width="1920" height="1080" viewBox="0 0 1920 1080" style={{ left: 0, top: 0, zIndex: 100, pointerEvents: active ? 'none' : 'auto' }}><path d={`M0 0H1920V1080H0z${holes}`} fillRule="evenodd" fill="rgba(28,20,22,.66)" />{!active && <rect width="1920" height="1080" fill="transparent" />}</svg>{rs.map((r, k) => <div key={k} className="ring" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />)}
    <div ref={box} key={t.id + i} className="panel abs pop row" data-over={Math.round(p.over)} style={{ left: p.x, top: p.y, width: w, zIndex: 102, gap: 20, alignItems: 'flex-end', padding: '0 16px 0 8px' }}><div style={{ width: 192, height: 178, overflow: 'hidden', flexShrink: 0, alignSelf: 'flex-end', marginBottom: -12 }}><Face look={g.look} ex={s.e ?? 'normal'} k={1.5} /></div>
      <div className="col grow" style={{ alignSelf: 'stretch', gap: 8, justifyContent: 'center', paddingTop: 4 }}><div className="row" style={{ alignItems: 'flex-start', gap: 18 }}><div className="grow" style={{ fontSize: 34, lineHeight: '50px', wordBreak: 'keep-all' }}>{s.t}</div><b className="num dim" aria-label="단계">{i + 1}/{t.steps.length}</b></div><div className="row sb"><Btn cls="sm" onClick={() => act({ t: 'tutOff', off: true })}>튜토리얼 건너뛰기</Btn><div className="row">{i > 0 && <Btn onClick={() => setI(i - 1)}>이전</Btn>}{need ? <b className="green" style={{ fontSize: 26 }}>{s.act === 'assign' ? '카드를 하나 눌러 주세요' : '빛나는 곳을 눌러 주세요'}</b> : <Btn cls="go t36" sfx="page" onClick={fwd}>{end ? '알겠어!' : '다음'}</Btn>}</div></div></div></div></div>;
}
/** Every explanation again, for whenever it is needed. */
export function Help() {
  const g = useGame((s) => s.g)!, act = useGame((s) => s.act), [id, setId] = useState('home'), t = TUTORIALS.find((x) => x.id === id)!;
  return <div className="row" style={{ alignItems: 'flex-start', gap: 26 }}><div style={{ width: 760, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{TUTORIALS.map((x) => <button key={x.id} className={`card ${id === x.id ? 'on' : ''}`} style={{ fontSize: 26 }} onClick={() => { sound('click'); setId(x.id); }}>{x.title}</button>)}</div>
    <div className="grow col" style={{ gap: 16 }}><b className="t48 b">{t.title}</b>{t.steps.map((s, i) => <div key={i} className="card" style={{ fontSize: 28, lineHeight: '42px' }}>{s.t}</div>)}<div className="row sb" style={{ marginTop: 12 }}><span>처음 하는 일마다 알려 주기</span><Btn cls={g.tut.off ? '' : 'on'} onClick={() => act({ t: 'tutOff', off: !g.tut.off })}>{g.tut.off ? '꺼짐' : '켜짐'}</Btn></div></div></div>;
}
