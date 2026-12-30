import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import type { Delta, Expr, Look } from '../types/index.ts';
import { type Dir, FRAMES, PIVOT, type Pose, bust, fpsOf, frame, lookKey, preloadLook } from '../art/avatar.ts';
import { iconUrl } from '../art/icons.ts';
import { picUrl } from '../art/pics.ts';
import { CLOTH, type Level, levelE, levelS, wearing } from '../systems/ConditionSystem.ts';
import { SEASON } from '../systems/CalendarSystem.ts';
import { PW, artName, depthMap, image, toPx, art } from '../art/places.ts';
import { NAME, act } from '../systems/data.ts';
import { seasonOf } from '../systems/CalendarSystem.ts';
import { station } from '../art/stations.ts';
import { sound } from '../utils/audio.ts';
import { useGame } from '../store/game.ts';
export { PlaceView, type Actor, type Vfx } from './PlaceView.tsx';
export const Icon = ({ id, k = 2, style, t }: { id: string; k?: number; style?: CSSProperties; t?: string }) => <img className="px" src={iconUrl(id)} width={20 * k} height={20 * k} alt={t ?? ''} title={t} draggable={false} style={{ flexShrink: 0, ...style }} />;
/** A 64 x 48 drawing: food, contests, game lengths. Whole-number scale. */
export const Pic64 = ({ id, k = 3, style }: { id: string; k?: number; style?: CSSProperties }) => <img className="px" src={picUrl(id)} width={64 * k} height={48 * k} alt="" draggable={false} style={{ flexShrink: 0, ...style }} />;
const LV: Record<Level, [string, string]> = { ok: ['#2f7d5b', ''], care: ['#a86a10', '!'], risk: ['#b23f45', '!!'], limit: ['#7a1f2c', '!!!'] };
/** Condition in words, a mark and a colour, so the colour is never the only sign. */
export const Lv = ({ e, s }: { e?: number; s?: number }) => { const l = e !== undefined ? levelE(e) : levelS(s!), [c, m] = LV[l.id]; return <span className="lv nw" style={{ background: c }}>{m && <b>{m} </b>}{l.name}</span>; };
export const Seasons = ({ fit, k = 1.5, text }: { fit: string; k?: number; text?: boolean }) => { const l = CLOTH[fit]?.seasons ?? []; return <span className="row" style={{ gap: 3 }} title={l.map((x) => SEASON[x]).join(', ')} aria-label={l.map((x) => SEASON[x]).join(', ')}>{l.length === 4 ? <Icon id="check" k={k} /> : l.map((x) => <Icon key={x} id={x} k={k} />)}{text && <b style={{ marginLeft: 4 }}>{l.length === 4 ? '사계절' : l.map((x) => SEASON[x]).join(' · ')}</b>}</span>; };
export const FitNote = ({ fit }: { fit: string }) => { const g = useGame((x) => x.g)!, w = wearing(fit, seasonOf(g.m)); return <div className={`card row ${w.lv ? '' : 'fitok'}`} style={{ gap: 10, padding: '8px 16px' }}><Icon id={w.lv ? 'warn' : 'check'} k={1.5} /><b>{w.lv === 0 ? '지금 계절에 알맞아요' : w.kind === 'cold' ? (w.lv === 2 ? '지금 입기에는 추워요' : '지금은 조금 추워요') : w.lv === 2 ? '지금 입기에는 더워요' : '지금은 조금 더워요'}</b></div>; };
export const Key = ({ k }: { k: string }) => <span className="key" aria-hidden="true">{k}</span>;
export function Btn({ children, onClick, cls = '', disabled, icon, sfx = 'click', title, style, k, tut }: { children?: ReactNode; onClick?: () => void; cls?: string; disabled?: boolean; icon?: string; sfx?: string; title?: string; style?: CSSProperties; k?: string; tut?: string }) {
  return <button data-tut={tut} className={`btn ${cls}`} disabled={disabled} title={title} style={style} onMouseEnter={() => sound('hover')} onClick={() => { sound(sfx); onClick?.(); }}><span className="row" style={{ justifyContent: 'center', gap: 9 }}>{icon && <Icon id={icon} k={cls.includes('sm') ? 1 : 2} />}{children}{k && <Key k={k} />}</span></button>;
}
export function Tabs({ list, v, set, style, tut }: { list: [string, ReactNode][]; v: string; set: (k: string) => void; style?: CSSProperties; tut?: string }) { return <div className="tabs" role="tablist" style={style}>{list.map(([k, t]) => <button key={k} data-tut={tut && tut + k} role="tab" aria-selected={v === k} className={`tab ${v === k ? 'on' : ''}`} onMouseEnter={() => sound('hover')} onClick={() => { sound('page'); set(k); }}>{t}</button>)}</div>; }
export function Window({ title, icon, onClose, children, w = 1560, h = 920, x, y, foot }: { title: string; icon?: string; onClose?: () => void; children: ReactNode; w?: number; h?: number; x?: number; y?: number; foot?: ReactNode }) {
  useKeys((k, e) => { if (k === 'Escape' && onClose && !e.defaultPrevented) { e.preventDefault(); sound('back'); onClose(); } });
  return <div className="abs fade" style={{ inset: 0, background: 'rgba(38,28,26,.48)', zIndex: 20 }} role="dialog" aria-label={title}><div className="panel pop abs col" style={{ width: w, height: h, left: x ?? (1920 - w) / 2, top: y ?? (1080 - h) / 2 }}>
    <div className="row sb" style={{ borderBottom: '2px solid #d5bb88', paddingBottom: 8 }}><div className="row t48 b ti">{icon && <Icon id={icon} k={2} />}{title}</div>{onClose && <Btn cls="sm" sfx="back" k="Esc" onClick={onClose}>닫기</Btn>}</div>
    <div className="grow scroll" style={{ padding: '4px 10px 6px 4px' }}>{children}</div>{foot}</div></div>;
}
export function Confirm({ title, children, foot }: { title: string; children?: ReactNode; foot: ReactNode }) { return <div className="abs fade" style={{ inset: 0, background: 'rgba(38,28,26,.55)', zIndex: 80, display: 'grid', placeItems: 'center' }} role="alertdialog" aria-label={title}><div className="panel pop col c" style={{ width: 860, gap: 16, padding: '8px 26px 12px' }}><b className="t48 b">{title}</b><div className="rule" /><div className="t36" style={{ fontSize: 27, lineHeight: '40px' }}>{children}</div><div className="row" style={{ justifyContent: 'center', gap: 18, marginTop: 8 }}>{foot}</div></div></div>; }
/** `to` marks where the value will be: a striped piece shows the change. */
export const Bar = ({ v, max, c, w = 240, to, h }: { v: number; max: number; c: string; w?: number | string; to?: number; h?: number }) => { const p = (n: number) => Math.max(0, Math.min(100, (n / max) * 100)), a = to === undefined ? v : Math.min(v, to); return <div className="bar" style={{ width: w, ...(h ? { height: h, borderRadius: h / 2 } : {}) }}><i style={{ width: `${p(a)}%`, background: c }} />{to !== undefined && to !== v && <u style={{ left: `${p(a)}%`, width: `${p(Math.abs(to - v))}%`, backgroundColor: to > v ? c : '#8d6a52' }} />}</div>; };
/** Portrait: 128 x 128, whole-number scale, from the same appearance record as the walking figure. */
export function Face({ look, ex = 'normal', k = 4, style, crop }: { look: Look; ex?: Expr; k?: number; style?: CSSProperties; crop?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), h = crop ?? 128, key = lookKey(look) + ex;
  useEffect(() => { let id = 0; const draw = () => { const b = bust(look, ex), c = ref.current; if (!c) return; if (!b) { id = window.setTimeout(draw, 60); return; } const x = c.getContext('2d')!; x.clearRect(0, 0, 128, 128); x.drawImage(b, 0, 0); c.dataset.ready = '1'; }; draw(); return () => clearTimeout(id); }, [key]);
  return <canvas ref={ref} className="face" width={128} height={h} style={{ width: 128 * k, height: h * k, display: 'block', flexShrink: 0, ...style }} />;
}
/** Portrait in a brass frame, for lists and small slots. */
export const Bust = ({ look, ex, s = 128, style, dark }: { look: Look; ex?: Expr; s?: 64 | 96 | 128 | 192 | 256; style?: CSSProperties; dark?: boolean }) => { const k = s === 64 || s === 96 ? 1 : s === 128 ? 1 : s === 192 ? 2 : 2, box = s; return <div style={{ width: box, height: box, borderRadius: 10, overflow: 'hidden', flexShrink: 0, border: '3px solid #5a4032', boxShadow: 'inset 0 0 0 2px #cba864, 0 2px 5px rgba(50,30,20,.3)', background: dark ? 'linear-gradient(#5b7f80,#31494d)' : 'linear-gradient(#d9ebe6,#f3e5c6)', position: 'relative', ...style }}><Face look={look} ex={ex} k={k} style={{ position: 'absolute', left: Math.round((box - 6 - 128 * k) / 2), top: s === 64 ? -22 : s === 96 ? -14 : s === 192 ? -22 : 0, height: 128 * k }} /></div>; };
export function Doll({ look, pose = 'Idle', dir = 'S', k = 3, style, still }: { look: Look; pose?: Pose; dir?: Dir; k?: number; style?: CSSProperties; still?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), key = lookKey(look);
  useEffect(() => { void preloadLook(look, [pose]); let id = 0, last: unknown = null; const t0 = performance.now(), run = (t: number) => { const f = still ? 0 : Math.floor(((t - t0) / 1000) * fpsOf(pose)) % FRAMES, fr = frame(look, pose, dir, f), x = ref.current?.getContext('2d'); if (fr && x && fr !== last) { last = fr; x.clearRect(0, 0, 80, 80); x.fillStyle = 'rgba(50,32,60,.22)'; for (let r = -3; r <= 3; r++) { const w = Math.round(11 * Math.sqrt(1 - (r / 3.6) ** 2)); x.fillRect(PIVOT[0] - w, PIVOT[1] + r, w * 2, 1); } x.drawImage(fr.cv, 0, 0); } if (!still || !fr) id = requestAnimationFrame(run); }; id = requestAnimationFrame(run); return () => cancelAnimationFrame(id); }, [key, pose, dir, still]);
  return <canvas ref={ref} width={80} height={80} style={{ width: 80 * k, height: 80 * k, flexShrink: 0, ...style }} />;
}
/** The picture on an activity card: the real place, with the player at the real work station. */
export function Vignette({ id, w, h, k = 2, still = true, style, i = 0 }: { id: string; w: number; h: number; k?: number; still?: boolean; style?: CSSProperties; i?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), g = useGame((s) => s.g)!, se = seasonOf(g.m), W = Math.ceil(w / k), H = Math.ceil(h / k), key = lookKey(g.look);
  useEffect(() => {
    const n = artName(act(id).scene, se), st = station(id, i), at = toPx(n, st.x, st.y), sleeping = st.pose === 'Sleep'; void preloadLook(g.look, [st.pose]); let t = 0, f = 0;
    const draw = () => { const c = ref.current; if (!c) return; const x = c.getContext('2d')!, bg = image(n), fr = frame(g.look, st.pose, st.dir, f), D = depthMap(n); if (!bg.complete || !bg.naturalWidth || !fr || (art(n).depth && !D)) { t = window.setTimeout(draw, 80); return; }
      const cx = Math.round(Math.max(0, Math.min(PW - W, at[0] - W / 2))), cy = Math.round(Math.max(0, Math.min(360 - H, at[1] - H + 3 + Math.max(0, H - 62) * 0.3))); x.clearRect(0, 0, W, H); x.drawImage(bg, -cx, -cy); if (sleeping) for (const l of ['f-bed', 'f-lump']) { const im = image(l + (g.room.bed ?? 'bed1').slice(3)); if (im.complete && im.naturalWidth) x.drawImage(im, -cx, -cy); }
      const X = Math.round(at[0]) - PIVOT[0], Y = Math.round(at[1]) - PIVOT[1], lim = (at[1] - art(n).oy) * 2 + 2, tmp = document.createElement('canvas'); tmp.width = tmp.height = 80; const q = tmp.getContext('2d')!; q.drawImage(fr.cv, 0, 0); if (D && !sleeping) { const im = q.getImageData(0, 0, 80, 80); for (let v = 0; v < 80; v++) for (let u = 0; u < 80; u++) { const I = X + u, J = Y + v; if (I >= 0 && J >= 0 && I < PW && J < 360 && D[J * PW + I] * 2 > lim && !fr.arm?.[v * 80 + u]) im.data[(v * 80 + u) * 4 + 3] = 0; } q.putImageData(im, 0, 0); } x.drawImage(tmp, X - cx, Y - cy); c.dataset.ready = '1';
      if (!still) { f = (f + 1) % 8; t = window.setTimeout(draw, 1000 / fpsOf(st.pose)); } };
    draw(); return () => clearTimeout(t);
  }, [id, se, key, still, i, W, H]);
  return <canvas ref={ref} className="vig" width={W} height={H} style={{ width: W * k, height: H * k, display: 'block', background: '#cfe0dc', ...style }} />;
}
/** "3/4" and "□/20" become stacked fractions, "2과 1/3" a mixed number. A date or a unit such as km/h stays as written. */
const FR = /^([\d□☐△○]+)\/([\d□☐△○]+)$/, Fr = ({ a, b }: { a: string; b: string }) => <span className="fr" role="math" aria-label={`${b.replace(/[□☐]/, '빈칸')}분의 ${a.replace(/[□☐]/, '빈칸')}`}><span>{a}</span><b>{b}</b></span>;
export function Rich({ t }: { t: string }) { const p = useMemo(() => t.split(/(\d+과 \d+\/\d+|[\d□☐△○]+\/[\d□☐△○]+|<[^>]+>)/), [t]); return <>{p.map((s, i) => { const x = s.match(/^(\d+)과 (\d+)\/(\d+)$/), m = s.match(FR); return x ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{x[1]}<Fr a={x[2]} b={x[3]} /></span> : m ? <Fr key={i} a={m[1]} b={m[2]} /> : s.startsWith('<') ? <u key={i}>{s.slice(1, -1)}</u> : <span key={i}>{s}</span>; })}</>; }
const PALS = ['siwoo', 'seoyeon', 'doyun', 'yuna', 'junho', 'harin'];
export const iconOf = (k: string) => (k in NAME && !PALS.includes(k) ? k : 'heart');
const good = (d: Delta) => (d.k === 'stress' ? d.v < 0 : d.v > 0);
export const Deltas = ({ d }: { d: Delta[]; big?: boolean }) => <div className="row wrap" style={{ gap: 10 }}>{d.map((x, i) => <span key={i} className={`chip delta ${good(x) ? 'up' : 'dn'}`} style={{ animationDelay: `${i * 0.07}s`, fontSize: 24, lineHeight: '34px', borderRadius: 19, padding: '3px 15px 4px 10px' }}><Icon id={iconOf(x.k)} k={1.5} />{NAME[x.k] ?? x.k} <b className="num">{x.v > 0 ? '+' : ''}{x.v}{x.k === 'money' ? 'G' : ''}</b></span>)}</div>;
/** The two marks: a teal ring and a crimson cross, both cut like brass inlay. */
export const Mark = ({ ok, s = 52 }: { ok: boolean; s?: number }) => <svg width={s} height={s} viewBox="0 0 52 52" role="img" aria-label={ok ? '성공' : '실패'}>{ok ? <><circle cx="26" cy="26" r="16" fill="none" stroke="#154c4c" strokeWidth="11" /><circle cx="26" cy="26" r="16" fill="none" stroke="#35a197" strokeWidth="7.5" /><path d="M13.500 22A13.500 13.500 0 0 1 26 12.800" fill="none" stroke="#c4f2e6" strokeWidth="2.600" strokeLinecap="round" /></> : <><path d="M13 13L39 39M39 13L13 39" stroke="#5c1822" strokeWidth="12" strokeLinecap="round" /><path d="M13 13L39 39M39 13L13 39" stroke="#c4424c" strokeWidth="8" strokeLinecap="round" /><path d="M13.500 12L22 20.500" stroke="#ffc9c0" strokeWidth="2.600" strokeLinecap="round" /></>}</svg>;
export function useKeys(f: (k: string, e: KeyboardEvent) => void) { const r = useRef(f); r.current = f; useEffect(() => { const h = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement || e.repeat) return; if ((e.key === 'Enter' || e.key === ' ') && (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) return; r.current(e.key, e); }; addEventListener('keydown', h); return () => removeEventListener('keydown', h); }, []); }
export function Typed({ t, onDone, fast }: { t: string; onDone?: () => void; fast?: boolean }) { const [n, set] = useState(fast ? t.length : 0); useEffect(() => { set(fast ? t.length : 0); if (fast) { onDone?.(); return; } let i = 0; const id = setInterval(() => { i += 1; set(i); if (i >= t.length) { clearInterval(id); onDone?.(); } }, 26); return () => clearInterval(id); }, [t, fast]); return <>{t.slice(0, n)}</>; }
/** A few quiet words when the game has written itself down. */
export function AutoSaved() { const at = useGame((s) => s.saved), bad = useGame((s) => s.unsaved); return at ? <div key={at} className="autosave" role="status">{bad ? '이 브라우저에는 저장할 수 없어요' : '자동 저장 완료'}</div> : null; }
export function Toasts() { const g = useGame((s) => s.g), note = useGame((s) => s.note), go = useGame((s) => s.act), say = useGame((s) => s.say), list = [...(g?.step?.k === 'quiz' || g?.step?.k === 'act' ? [] : (g?.toast ?? []).slice(-3)), ...(note ? [note] : [])], key = list.join('|');
  useEffect(() => { if (!key) return; const id = setTimeout(() => { if (useGame.getState().g?.toast.length) go({ t: 'toast' }); say(''); }, 3200); return () => clearTimeout(id); }, [key]);
  return <div className="abs col" style={{ left: 0, right: 0, top: 24, zIndex: 90, alignItems: 'center', pointerEvents: 'none' }} role="status">{list.map((t, i) => <div key={i} className="dark pop t36" style={{ fontSize: 27 }}>{t}</div>)}</div>; }
