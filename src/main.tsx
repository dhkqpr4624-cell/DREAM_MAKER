import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { useGame } from './store/game.ts';
import { mountFrames } from './art/frames.ts';
import { preloadPortraits } from './art/avatar.ts';
import { Collection, Credits, Settings, Teacher } from './scenes/Extra.tsx';
import { Create, GradePick, Length, Slots, Title } from './scenes/Title.tsx';
import { Opening } from './scenes/Opening.tsx';
import { Guide } from './components/Guide.tsx';
import { Home } from './scenes/Home.tsx';
import { Planner } from './scenes/Schedule.tsx';
import { PANELS, Town, Visit } from './scenes/Panels.tsx';
import { StepView } from './scenes/Steps.tsx';
import { AutoSaved, Toasts } from './components/ui.tsx';
import { music, unlockAudio } from './utils/audio.ts';
import { seasonOf } from './systems/CalendarSystem.ts';
import { preload } from './art/places.ts';
import { sceneById } from './systems/data.ts';
mountFrames();
function App() {
  const s = useGame(), { g, screen, panel, loc } = s, [k, setK] = useState(1), [tall, setTall] = useState(''), [stay, setStay] = useState(false), st = g?.step;
  useEffect(() => { void preloadPortraits(); void preload(); const esc = (e: KeyboardEvent) => { const q = useGame.getState(); if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('[role=dialog]') || q.screen !== 'game' || q.g?.step) return; if (q.panel === 'schedule' || (q.loc && q.g?.trip?.loc === q.loc)) return; if (q.loc) q.visit(''); else if (q.panel) q.open(''); }; addEventListener('keydown', esc); const f = () => { const d = document.documentElement; setK(Math.min(d.clientWidth / 1920, d.clientHeight / 1080)); const up = d.clientHeight > d.clientWidth; setTall(!up ? '' : matchMedia('(pointer: coarse)').matches ? 'touch' : d.clientWidth < 700 ? 'small' : ''); if (!up) setStay(false); }; f(); addEventListener('resize', f); /* Some tablets report the new size a moment after they were turned. */ const see = new ResizeObserver(f); see.observe(document.documentElement); /* Closing the on-screen keyboard can leave the page pushed up. */ const back = () => setTimeout(() => scrollTo(0, 0), 60); addEventListener('focusout', back); const u = () => unlockAudio(); for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(t, u); // Safari starts sound only when the finger is lifted
    return () => { removeEventListener('keydown', esc); removeEventListener('resize', f); see.disconnect(); removeEventListener('focusout', back); for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) removeEventListener(t, u); }; }, []);
  const tune = screen !== 'game' || !g ? 'title' : !st ? (loc || panel === 'town' ? 'day' : panel === 'schedule' ? 'home' : seasonOf(g.m)) : st.k === 'scene' ? sceneById(st.id).mood ?? 'day' : st.k === 'quiz' ? (st.ctx === 'act' ? '' : st.ctx === 'exam' || st.ctx === 'contest' ? 'exam' : 'study') : st.k === 'examAsk' || st.k === 'contestIntro' ? 'exam' : ['ending', 'epilogue', 'report'].includes(st.k) ? 'ending' : st.k === 'act' || st.k === 'result' ? '' : 'home';
  useEffect(() => { if (tune) music(tune); }, [tune]);
  const P = panel && PANELS[panel];
  let view = null;
  if (screen === 'title') view = <Title />; else if (screen === 'slots') view = <Slots mode="new" />; else if (screen === 'load') view = <Slots mode="load" />; else if (screen === 'grade') view = <GradePick />; else if (screen === 'opening') view = <Opening />; else if (screen === 'create') view = <Create />; else if (screen === 'length') view = <Length />; else if (screen === 'collection') view = <Collection />; else if (screen === 'settings') view = <Settings />; else if (screen === 'teacher') view = <Teacher />; else if (screen === 'credits') view = <Credits />;
  else if (g) view = st ? <StepView st={st} /> : loc ? <Visit key={loc} loc={loc} /> : panel === 'town' ? <Town /> : panel === 'schedule' ? <Planner /> : panel === 'room' && P ? <P /> : <><Home />{P && <P />}{panel === 'settings' && <Settings inGame />}</>;
  const where = screen !== 'game' || !g ? '' : st ? st.k : loc ? s.sub || 'visit' : panel || (g.news.length ? '' : 'home');
  return <>{tall && (tall === 'small' || stay) && <div className="turn">화면을 가로로 돌리면 크게 볼 수 있어요</div>}{tall === 'touch' && !stay && <div className="turnover" role="alertdialog" aria-label="화면 돌리기"><i /><div>기기를 가로로 돌려 주세요.<br />하던 게임은 그대로 이어져요.</div><button onClick={() => setStay(true)}>세로로 계속하기</button></div>}<div id="stage" style={{ transform: `scale(${k}) translate(-50%,-50%)` }}>{view}{where && <Guide screen={where} />}<Toasts />{screen === 'game' && <AutoSaved />}</div></>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
