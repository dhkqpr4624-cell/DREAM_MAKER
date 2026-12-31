import type { Game } from '../types/index.ts';
import { subjects } from '../systems/YearSystem.ts';
import { NAME, QMAP, UNITS } from '../systems/data.ts';
import { answerText, responseText, subjectStats } from '../systems/QuizSystem.ts';
export function download(name: string, text: string, type = 'application/json') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name.replace(/[^\p{L}\d ._-]/gu, ''); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
// Cells that a spreadsheet would read as a formula get a leading apostrophe.
const cell = (v: unknown) => { const s = String(v ?? ''), t = /^[=+\-@\t\r]/.test(s) && !/^-?\d+([./]\d+)?$/.test(s) ? "'" + s : s; return `"${t.replace(/"/g, '""')}"`; };
const strip = (t: string) => t.replace(/[<>]/g, '');
export const records = (g: Game) => Object.entries(g.hist).filter(([id]) => QMAP.has(id)).map(([id, h]) => { const q = QMAP.get(id)!; return { id, 과목: NAME[q.s], 단원: UNITS[q.g][q.s][q.u] ?? q.u, 문제: strip(q.q), 정답: answerText(q), 푼횟수: h.n, 맞힌횟수: h.ok, 첫시도: h.first ? '정답' : '오답', 최근: h.last ? '정답' : '오답', 최근답: h.v === undefined ? '' : responseText(q, h.v), 출처: q.src === 'teacher' ? '선생님' : '기본' }; });
export function csv(g: Game): string { const r = records(g), k = ['id', '과목', '단원', '문제', '정답', '푼횟수', '맞힌횟수', '첫시도', '최근', '최근답', '출처'] as const; return '\ufeff' + [k.map(cell).join(','), ...r.map((x) => k.map((c) => cell(x[c])).join(','))].join('\r\n'); }
export const report = (g: Game) => JSON.stringify({ 이름: g.name, 학년: g.grade, 진행월: g.m + 1, 과목: Object.fromEntries(subjects(g.grade).map((s) => [NAME[s], subjectStats(g, s)])), 종합평가: g.exams, 문제: records(g) }, null, 1);
