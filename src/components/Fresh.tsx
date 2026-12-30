import { useEffect, useState } from 'react';
import type { Game } from '../types/index.ts';
import { useGame } from '../store/game.ts';
import { fresh } from '../systems/Game.ts';
/** A small mark for something that has not been looked at yet. */
export const New = ({ show = true, style }: { show?: boolean; style?: React.CSSProperties }) => (show ? <span className="new" style={style}>NEW</span> : null);
/** What is new in these groups right now. Seeing it is what clears it: the marks stay on this screen until it closes, but are already written down as read. */
export function useFresh(...pre: string[]): Set<string> {
  const g = useGame((s) => s.g) as Game, go = useGame((s) => s.act), [first, set] = useState<string[]>([]), now = pre.flatMap((p) => fresh(g, p)), key = now.join('|');
  useEffect(() => { if (now.length) { set((l) => [...l, ...now]); go({ t: 'seen', keys: now }); } }, [key]);
  return new Set([...first, ...now]);
}
