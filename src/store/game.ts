import { create } from 'zustand';
import type { Cat, Config, Game, Look, Question, Year } from '../types/index.ts';
import { type Action, TUTORIALS, newGame, reduce } from '../systems/Game.ts';
import { type Global, erase, load, loadGlobal, save, saveGlobal, unlock } from '../systems/SaveSystem.ts';
import { setTeacherBank } from '../systems/data.ts';
import { setVolume, sound } from '../utils/audio.ts';
export type Screen = 'title' | 'slots' | 'grade' | 'opening' | 'create' | 'length' | 'load' | 'collection' | 'settings' | 'teacher' | 'credits' | 'game';
export type Panel = '' | 'schedule' | 'stats' | 'town' | 'friends' | 'bag' | 'room' | 'career' | 'journal' | 'settings' | 'meals' | 'wardrobe' | 'help';
/** The person made on the creation screen, kept until a length is chosen. */
export interface Draft { name: string; look: Look; bday: number; wish: string; grade?: Year }
interface S {
  /** When the game last saved itself at a point worth telling, and whether that failed. */ saved: number; unsaved: boolean; /** Writes what is waiting to the slot in use. */ flush(): boolean; /** What the planner's tutorial asks for right now. */ lesson: { cat: Cat; week?: number; assign: boolean } | null;
  screen: Screen; panel: Panel; slot: number; g: Game | null; glob: Global; note: string; loc: string; paused: boolean; pause(p: boolean): void; draft: Draft | null; /** An explanation is on screen, so the week waits. */ guiding: boolean; /** The planner's four weeks are filled. */ full: boolean; /** What a place is showing: '', 'clothes', 'food' or 'goods'. */ sub: string;
  go(s: Screen): void; open(p: Panel): void; visit(l: string): void; say(t: string): void;
  begin(slot: number, p: Draft, months: Config['months'], guide: boolean): void; resume(slot: number): void; act(a: Action): void; saveNow(): void; remove(slot: number): void; put(slot: number, g: Game): void;
  setGlob(p: Partial<Global>): void; setCfg(c: Partial<Config>): void; setBank(q: Question[]): void; quit(): void;
}
const glob = loadGlobal(); if (glob.speed === 3) glob.speed = 4; setVolume(glob.bgm, glob.sfx);
let started = Date.now();
/** Moments worth a short word: something was finished, bought or decided. Everything else is saved just as surely, but silently. */
const TELL = new Set<Action['t']>(['start', 'plan', 'meal', 'buy', 'order', 'wear', 'gift', 'talk', 'outing', 'home', 'enter', 'retry', 'tut', 'place', 'wish', 'heart']);
const worth = (a: Action, o: Game, n: Game) => TELL.has(a.t) || o.m !== n.m || o.acts.length !== n.acts.length || o.met.length !== n.met.length || o.contests.length !== n.contests.length || o.exams.length !== n.exams.length || (o.step?.k === 'scene' && n.step?.k !== 'scene') || (n.step?.k === 'ending' && o.step?.k !== 'ending');
/** Changes made close together are written once. The wait is short, and leaving the page writes at once. */
const WAIT = 300, QUIET = 5000; let timer: ReturnType<typeof setTimeout> | undefined, dirty = false, tell = false;
export const useGame = create<S>((set, get) => ({
  saved: 0, unsaved: false, lesson: null,
  flush: () => { clearTimeout(timer); timer = undefined; if (!dirty) return true; const { g, slot, saved } = get(); dirty = false; if (!g || !slot) return true; const ok = save(slot, g), now = Date.now(); if ((tell && now - saved > QUIET) || (!ok && !get().unsaved)) set({ saved: now, unsaved: !ok }); tell = false; return ok; },
  screen: 'title', panel: '', slot: 0, g: null, glob, note: '', loc: '', draft: null, guiding: false, full: false, sub: '', paused: false, pause: (paused) => set({ paused }),
  go: (screen) => { sound('page'); set({ screen, panel: '' }); }, open: (panel) => { sound(panel ? 'page' : 'back'); set({ panel, loc: '' }); }, visit: (loc) => { sound(loc ? 'page' : 'back'); set({ loc, sub: '' }); }, say: (note) => set({ note }),
  begin: (slot, p, months, guide) => { get().flush(); const g = newGame(p, { ...get().glob.cfg, months, begin: 3 }); g.tut.off = !guide; const ok = save(slot, g); started = Date.now(); get().setGlob({ last: slot }); set({ slot, g, screen: 'game', panel: '', loc: '', draft: null, saved: started, unsaved: !ok }); },
  resume: (slot) => { get().flush(); const r = load(slot); if (!r.g) { set({ note: r.broken ? '저장 파일이 손상되어 불러올 수 없어요.' : '저장된 게임이 없어요.' }); return; } started = Date.now(); get().setGlob({ last: slot }); const lesson = TUTORIALS.find((t) => t.id === r.g!.tut.at?.id); set({ slot, g: r.g, screen: 'game', saved: 0, /* A lesson in the planner goes on in the planner. */ panel: !r.g.step && !r.g.running && !r.g.tut.off && lesson?.screen === 'schedule' ? 'schedule' : !r.g.step && !r.g.running && r.g.trip ? 'town' : '', /* A visit whose result was not closed yet is opened again, with whatever waits behind it. */ loc: !r.g.step && !r.g.running && r.g.trip ? r.g.trip.loc : '', sub: r.g.trip?.eat ? 'food' : '', note: r.recovered ? '손상된 저장을 직전 저장으로 복구했어요.' : '' }); },
  act: (a) => { const old = get().g; if (!old) return; const g = reduce(old, a); const n = Date.now(); g.play += Math.min(120000, n - started); started = n; set({ g }); dirty = true; tell ||= worth(a, old, g); timer ??= setTimeout(() => get().flush(), WAIT); if (g.step?.k === 'ending' && old.step?.k !== 'ending') get().setGlob(unlock(get().glob, g.step.career, g.name)); },
  saveNow: () => { const { g, slot } = get(); clearTimeout(timer); timer = undefined; dirty = tell = false; if (g) set({ note: save(slot, g) ? '저장했어요.' : '이 브라우저에 저장할 수 없어요. 저장 파일로 내보내 주세요.' }); },
  remove: (slot) => { erase(slot); set({ note: `${slot}번 저장을 지웠어요.` }); }, put: (slot, g) => { save(slot, g); set({ note: `${slot}번 슬롯에 불러왔어요.` }); },
  setGlob: (p) => { const x = { ...get().glob, ...p }; saveGlobal(x); setVolume(x.bgm, x.sfx); set({ glob: x }); }, setCfg: (c) => get().setGlob({ cfg: { ...get().glob.cfg, ...c } }), setBank: (bank) => { setTeacherBank(bank); get().setGlob({ bank }); },
  quit: () => { get().saveNow(); set({ screen: 'title', panel: '', g: null, loc: '', note: '' }); },
}));
if (typeof addEventListener === 'function') { const now = () => { useGame.getState().flush(); }; addEventListener('pagehide', now); addEventListener('beforeunload', now); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') now(); }); }
