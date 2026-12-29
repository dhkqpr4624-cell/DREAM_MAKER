import NET from '../data/careernet.json';
import { sound } from '../utils/audio.ts';
import { Icon } from './ui.tsx';
interface Job { name: string; seen: string; desc: string }
interface Ref { match: string; job?: string; search?: string; note: string; related: string[] }
const JOBS = NET.jobs as Record<string, Job>, REFS = NET.careers as Record<string, Ref>;
export const jobUrl = (n: string) => NET.view + n;
/** Where the button for a career leads: its own page, or the official list when no page could be confirmed. */
export const careerUrl = (id: string) => (REFS[id].job ? jobUrl(REFS[id].job!) : NET.source);
// Every link opens a new tab, so the finished game stays exactly where it is.
const out = { target: '_blank', rel: 'noopener noreferrer', onClick: (e: React.MouseEvent) => { e.stopPropagation(); sound('page'); } };
export function CareerLinks({ id }: { id: string }) {
  const r = REFS[id], main = r.job ? JOBS[r.job] : null;
  return <div className="col" style={{ gap: 14 }} data-careernet={id}>
    <a {...out} className="btn go t36 c" href={careerUrl(id)} style={{ display: 'block', textDecoration: 'none', padding: '13px 20px 15px' }}>{id === 'none' ? '커리어넷에서 직업 둘러보기' : r.match === 'same' ? '커리어넷에서 이 직업 알아보기' : main ? '커리어넷에서 가장 가까운 직업 알아보기' : '커리어넷 직업 목록에서 찾아보기'}</a>
    {(r.note || main) && <div style={{ fontSize: 23, lineHeight: '33px' }}>{main && <b>커리어넷 이름: {main.name}. </b>}{r.note}</div>}
    <b className="head">함께 탐색해 볼 직업</b>
    <div className="col" style={{ gap: 9 }}>{r.related.map((n) => <a key={n} {...out} className="card row link" href={jobUrl(n)} style={{ gap: 14, padding: '10px 16px' }}><span className="grow"><b className="ti" style={{ fontSize: 27 }}>{JOBS[n].name}</b><span style={{ display: 'block', fontSize: 23, lineHeight: '32px' }}>{JOBS[n].desc}</span></span><Icon id="arrow" k={1.5} /></a>)}</div>
    <span className="dim t22">커리어넷은 새 창에서 열려요. 게임은 그대로 남아 있어요.</span></div>;
}
