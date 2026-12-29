import type { Game, Look } from '../types/index.ts';
import { npc } from '../systems/data.ts';
import { careerLook, fixLook } from './look.ts';
/** People without a name: classmates, customers, teachers and shopkeepers. Fixed, so a place always has the same faces. */
const x = (sex: Look['sex'], skin: string, hair: string, hairColor: string, outfit: string, scheme = 'Default', more: Partial<Look> = {}): Look => ({ sex, skin, hair, hairColor, eyeColor: 'Hazel', outfit, scheme, colors: {}, ...more });
export const EXTRA: Record<string, Look> = {
  k1: x('Male', 'Peach', 'M02', 'Soft Black', 'M03'), k2: x('Female', 'Ivory', 'F02', 'Dark Brown', 'F17'), k3: x('Male', 'Umber', 'M08', 'Jet Black', 'M05', 'Earth'), k4: x('Female', 'Olive', 'F10', 'Chocolate Brown', 'F06', 'Sage'),
  a1: x('Male', 'Ivory', 'M03', 'Dark Brown', 'M14'), a2: x('Female', 'Peach', 'F03', 'Medium Brown', 'F13'), a3: x('Female', 'Gold', 'F12', 'Soft Black', 'F05', 'Berry'), a4: x('Male', 'Porcelain', 'M04', 'Silver Grey', 'M08', 'Default', { glasses: true }),
  t1: x('Male', 'Ivory', 'M06', 'Soft Black', 'M11', 'Default', { glasses: true }), t2: x('Female', 'Peach', 'F04', 'Chestnut Brown', 'F11'), t3: x('Male', 'Gold', 'M01', 'Dark Brown', 'M16'), t4: x('Female', 'Porcelain', 'F06', 'Auburn', 'U02'),
  b1: x('Female', 'Ivory', 'F08', 'Medium Brown', 'U03'), b2: x('Male', 'Olive', 'M05', 'Jet Black', 'M18'),
};
/** NPC appearances live in characters.json, so they never change between visits or saves. */
const memo = new Map<string, Look>();
export function npcLook(id: string, adult = false): Look { const k = id + (adult ? '+' : ''); if (EXTRA[id]) return EXTRA[id]; let l = memo.get(k); if (!l) { const n = npc(id) as unknown as { look: Look; adult: boolean; adultOutfit?: string }; l = fixLook(adult && n.adultOutfit ? { ...n.look, outfit: n.adultOutfit, scheme: 'Default' } : n.look); memo.set(k, l); } return l; }
export const adultLook = (g: Pick<Game, 'look'>, career: string) => careerLook(g.look, career);
