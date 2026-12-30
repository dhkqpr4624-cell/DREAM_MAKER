export type Subj = 'korean' | 'math' | 'social' | 'science' | 'english' | 'practical' | 'music' | 'art';
export type Life = 'body' | 'focus' | 'social2' | 'create' | 'duty' | 'conf';
export type Cond = 'energy' | 'stress' | 'money';
/** The school year whose textbooks the questions follow. It is chosen once, at the start of a game, and never changes with the months. */
export type Year = 3 | 4 | 5 | 6;
export type Cat = 'study' | 'work' | 'self' | 'rest';
export type NpcId = 'siwoo' | 'seoyeon' | 'doyun' | 'yuna' | 'junho' | 'harin';
export type Grade = 'great' | 'good' | 'poor' | 'fail';
export type Expr = 'normal' | 'happy' | 'laugh' | 'sad' | 'worry' | 'angry' | 'surprise' | 'think' | 'shy' | 'tired';
export interface Activity {
  id: string; name: string; cat: Cat; desc: string; scene: string; pose: string; subj: Subj[]; q: number;
  energy: number; stress: number; money: number; life: Partial<Record<Life, number>>; /** The small weekly cost to one other skill. Applied once a week, whatever the answers. */ minus?: Partial<Record<Life, number>>;
  /** Units (subject:unit) whose questions suit this activity. */ topics?: string[];
  /** Any one of these conditions opens it (all of the words inside one must hold). None: open from the start. */ unlock?: string[]; /** The version 4 rule, used only to read old saves. */ old?: Record<string, number> | null; /** Done outdoors, so clothes matter fully. */ out?: boolean; tags: string[]; friend?: boolean; /** Work and exercise: what the daily result depends on. Nobody is asked a question. */ stats?: string[];
}
export type QType = 'choice' | 'short' | 'number' | 'order' | 'match';
export interface Question {
  id: string; s: Subj; u: string; t: QType; q: string; c?: string[]; r?: string[]; a: (string | number)[]; e: string;
  fig?: string; src: 'provisional' | 'teacher';
  /** School year, term (0: the whole year), what is learnt, level (1 recall, 2 understanding, 3 use, 4 reasoning) and [textbook, pages]. */ g: Year; sem?: number; lc?: string; d?: number; ref?: [string, string]; /** Kept for old records only; never asked. */ old?: 1;
}
/** The one appearance record. Walking avatar, activity poses and portrait are all drawn from it. */
export interface Look {
  sex: 'Male' | 'Female'; skin: string; hair: string; hairColor: string; eyeColor: string; outfit: string; scheme: string; colors: Record<string, string>; glasses?: boolean;
}
export interface Career {
  id: string; name: string; desc: string; scene: string; cos: string; ac: Partial<Record<Subj | 'all' | 'best', number>>;
  life: Partial<Record<Life, number>>; /** Weeks of experience for a three-year game: [tag, weeks]. */ acts: [string, number][]; /** Contests to take part in: [contest, times]. */ feat?: [string, number]; /** How the parts of the suitability score are weighed. */ type: 'study' | 'craft' | 'art' | 'body' | 'people'; story: string; line: string; tier: number;
}
export interface Item {
  id: string; name: string; kind: 'food' | 'meal' | 'cloth' | 'furni' | 'gift' | 'trophy'; price: number; desc: string;
  energy?: number; stress?: number; outfit?: string; slot?: string; tag?: string;
}
/** `on`: the answer is offered only then. 'romance' while confession stories are on and nobody is loved, otherwise a flag. */
export interface Choice { t: string; fx: string; on?: string; s: SItem[] }
export type SItem =
  | { l: [string, Expr, string] } | { c: Choice[] }
  | { q: [Subj | 'all', number]; ok: SItem[]; ng: SItem[] } | { fx: string } | { bg: string } | { if: string; s: SItem[]; e: SItem[] };
/** An invitation from a friend, or a meeting both have agreed to. Only the player's own answer turns the first into the second. */
export interface Meet { npc: NpcId; loc: string; due: number }
/** Where an encounter happens. The screen keeps that place, the camera and everyone in it. */
export interface Here { act?: string; i?: number; loc?: string; who: string }
export interface Rank { n: string; id?: string; s: number; me?: boolean }
export interface Scene {
  id: string; title: string; kind: string; bg: string; who: string[]; when?: string; prev?: string; not?: string; cd?: number;
  mood?: string; /** Maps where it can be told. None: anywhere. */ at?: string[]; /** The answer is written in the journal. */ log?: number; /** The friend it belongs to. */ of?: string; s: SItem[];
}
export interface QAns { id: string; ok: boolean; v: unknown; w: number }
export type QCtx = 'act' | 'exam' | 'contest' | 'scene' | 'review';
export interface Delta { k: string; v: number }
export interface Result {
  act: string; label: string; grade: Grade | null; ok: number; n: number; d: Delta[]; notes: string[]; forced?: boolean; free?: boolean; w: number; days: string; res: number[]; meal?: { id: string; energy: number; stress: number }; tag?: string; lv?: [number, number];
}
export type Step =
  /** One week. `days` is 'qqqqq' (Monday to Friday, one question a day), 'wwwww' (work or exercise: each day is decided by `roll` and the player's strength) or 'r' (a week of rest). Version 3 saves may still hold a seven-letter week with p for practice. `res` holds what is already decided (1 success, 0 failure). */
  | { k: 'act'; w: number; act: string; forced: boolean; days: string; res: number[]; qs: string[]; ans: QAns[]; ask: boolean; fb: boolean;
      /** Version 5: energy and stress are spent day by day. `cost` is the whole week, `from` the values on Monday. */ cost?: [number, number]; from?: [number, number]; cloth?: number; /** The friend who is really there this week, and the day on which something may happen. */ who?: string; day?: number; /** Five numbers drawn on Monday. They are saved, so a reload never draws again. */ roll?: number[]; mission?: string }
  | { k: 'quiz'; ctx: QCtx; qs: string[]; i: number; ans: QAns[]; fb: boolean; title: string; w?: number; subj?: Subj; rest?: SItem[]; scene?: string; forced?: boolean; act?: string; ok?: SItem[]; ng?: SItem[]; here?: Here; contest?: string }
  | { k: 'result'; r: Result }
  | { k: 'scene'; id: string; todo: SItem[]; bg: string; fx: Delta[]; log?: number; here?: Here; /** A meeting is put together from parts, so its lines are kept here. */ src?: SItem[]; name?: string }
  /** A new friend has just been registered. */ | { k: 'friend'; who: string; here?: Here; bg: string }
  | { k: 'examAsk' } | { k: 'examResult'; ok: number; n: number; per: Record<string, [number, number]>; d: Delta[]; rank: string }
  | { k: 'board' } | { k: 'contestIntro'; id: string } | { k: 'contestResult'; id: string; ok: number; n: number; d: Delta[]; ability: number; score: number; rank: number; prize: string; table: Rank[]; friend?: string }
  /** The body gave out; then the morning after going back to the day before. */ | { k: 'over'; why: 'energy' | 'stress'; act: string } | { k: 'recover' } | { k: 'weather'; kind: 'hot' | 'cold'; lv: number; act: string }
  | { k: 'future'; list: string[]; near: string[] } | { k: 'ending'; career: string } | { k: 'epilogue'; list: string[]; i: number } | { k: 'report' };
export interface QRec { n: number; ok: number; first: boolean; last: boolean; t: number; v?: unknown }
export interface Config {
    months: 12 | 24 | 36; sem: 'all' | '1' | '2'; off: string[]; qStudy: number; qWork: number; qExam: number; target: number; speed: number; teacherOnly: boolean; /** First calendar month: 3 (school year). Saves made before version 5 began in January. */ begin: number; /** Whether confession stories may appear. */ romance: boolean;
}
export interface Game {
  v: number; id: string; at: number; play: number; rng: number; name: string; look: Look; bday: number; wish: string; wishLog: [number, string][]; /** Version 8 */ grade: Year;
  cfg: Config; m: number; w: number; ac: Record<Subj, number>; life: Record<Life, number>; energy: number; stress: number; money: number;
  slots: (string | null)[]; running: boolean; streak: { cat: string; n: number }; step: Step | null; next: Step[];
  aff: Record<NpcId, number>; rival: number; story: Record<NpcId, number>; met: string[]; mate: NpcId | null;
  promise: { npc: NpcId; act: string; due: number; done?: boolean } | null; outings: number; talked: string[]; foods: number;
  items: Record<string, number>; room: Record<string, string>; outfits: string[];
  flags: string[]; seen: Record<string, number>; exp: Record<string, number>; hist: Record<string, QRec>;
  log: { m: number; ac: Record<Subj, number>; life: Record<Life, number>; money: number }[]; acts: { m: number; w: number; a: string; g: Grade | null; d?: [string, number][]; ok?: number; n?: number }[];
  exams: { m: number; ok: number; n: number }[]; awards: { m: number; t: string }[]; memories: { m: number; id: string; t: string; bg: string }[];
  fair: number; done: string | null; toast: string[]; say?: { who: string; e: Expr; t: string } | null;
  /** Version 5 */
  open: string[]; news: string[]; meal: string; /** Things that may happen only once: 'meal:<month>', 'fee:<month>', 'board:<month>' … */ tx: Record<string, number>; ledger: { m: number; w: number; k: string; v: number }[];
  contest: string; contests: { m: number; id: string; rank: number; score: number }[]; chats: Record<string, number>; tut: { done: string[]; off: boolean; /** The explanation under way and its step, so that a reload continues there. */ at?: { id: string; i: number } }; /** The game as it was on the morning of the current day, as text. */ check: string; overs: number; trip: { loc: string; d: Delta[]; eat?: string; /** The time-passing scene has not been shown yet. */ show?: boolean } | null;
  /** Version 6 */ /** The four weeks being tried out in the planner. The plan itself is `slots`. */ draft: (string | null)[] | null; diary: { m: number; id: string; a: string }[];
  /** Version 7 */ /** What has been looked at, by key. */ read: string[]; invite: Meet | null; date: Meet | null; /** How often the player has met each friend by appointment. */ dates: Record<string, number>; /** What became of the friends in this game: decided once. */ jobs: Record<string, string>; /** The month in which an older save was converted: only the time left counts for experience. */ from7?: number;
}
