import { subjects } from '../systems/YearSystem.ts';
import { useState } from 'react';
import type { Game } from '../types/index.ts';
import { LIFE, NAME } from '../systems/data.ts';
import { Btn } from '../components/ui.tsx';
const C = ['#d8604e', '#3f80c0', '#d89a28', '#4a9868', '#8a60c0', '#8a6a4a', '#c06a9a', '#6a8a3a'];
export function Chart({ g, w = 1500, h = 480 }: { g: Game; w?: number; h?: number }) {
  const [life, set] = useState(false), ks = (life ? LIFE : subjects(g.grade)) as string[], v = (i: number, k: string) => (life ? (g.log[i].life as Record<string, number>)[k] : (g.log[i].ac as Record<string, number>)[k]), n = g.log.length, max = Math.max(50, ...g.log.map((_, i) => Math.max(...ks.map((k) => v(i, k))))), T = 24, B = h - 48, X = (i: number) => 80 + (i / Math.max(1, g.cfg.months - 1)) * (w - 260), Y = (a: number) => B - (a / max) * (B - T);
  const ends = ks.map((k, i) => ({ k, i, y: Y(v(n - 1, k)) })).sort((a, b) => a.y - b.y); ends.forEach((e, i) => { if (i && e.y < ends[i - 1].y + 30) e.y = ends[i - 1].y + 30; });
  return <div className="col"><div className="row"><Btn cls={`sm ${life ? '' : 'on'}`} onClick={() => set(false)}>학력</Btn><Btn cls={`sm ${life ? 'on' : ''}`} onClick={() => set(true)}>생활 능력</Btn></div>
    <svg width={w} height={h} role="img" aria-label="월별 성장 그래프" style={{ background: '#fffaf0', border: '4px solid #ecd8b8' }}>{[0, 0.25, 0.5, 0.75, 1].map((f) => <g key={f}><line x1="80" x2={w - 180} y1={Y(max * f)} y2={Y(max * f)} stroke="#ecdcc0" strokeWidth="4" shapeRendering="crispEdges" /><text x="68" y={Y(max * f) + 8} textAnchor="end" fontSize="24" fill="#7a6078">{Math.round(max * f)}</text></g>)}{Array.from({ length: g.cfg.months / 12 }, (_, y) => <text key={y} x={X(y * 12)} y={h - 14} fontSize="24" fill="#7a6078">{y + 1}년 차</text>)}
      {ks.map((k, i) => <g key={k}><polyline fill="none" stroke={C[i]} strokeWidth="4" points={g.log.map((_, j) => `${X(j)},${Y(v(j, k))}`).join(' ')} /><circle cx={X(n - 1)} cy={Y(v(n - 1, k))} r="6" fill={C[i]} /></g>)}{ends.map((e) => <text key={e.k} x={X(n - 1) + 16} y={e.y + 8} fontSize="24" fontWeight="700" fill={C[e.i]}>{NAME[e.k]} {Math.round(v(n - 1, e.k))}</text>)}</svg></div>;
}
