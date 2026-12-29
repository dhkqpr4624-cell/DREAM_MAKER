import type { Game } from '../types/index.ts';
/** The first calendar month of the game being shown. Set whenever a game is loaded or changed: 3 for new games, 1 for saves older than version 5. */
let BEGIN = 3;
export const setBegin = (n: number) => { BEGIN = n; };
export const yearOf = (m: number) => Math.floor(m / 12) + 1;
export const monthOf = (m: number, begin = BEGIN) => ((m + begin - 1) % 12) + 1;
export type Season = 'spring' | 'summer' | 'fall' | 'winter';
export const seasonOf = (m: number): Season => {
  const k = monthOf(m);
  return k >= 3 && k <= 5 ? 'spring' : k <= 8 && k >= 6 ? 'summer' : k >= 9 && k <= 11 ? 'fall' : 'winter';
};
export const SEASON = { spring: '봄', summer: '여름', fall: '가을', winter: '겨울' };
/** Story progress in thirds, whatever length was chosen. */
export const stageOf = (g: Game) => Math.min(2, Math.floor((g.m * 3) / g.cfg.months));
/** High school: first year at sixteen. */
export const ageOf = (g: Game) => 16 + yearOf(g.m);
export const dateText = (m: number, begin = BEGIN) => `${yearOf(m)}학년 ${monthOf(m, begin)}월`;
