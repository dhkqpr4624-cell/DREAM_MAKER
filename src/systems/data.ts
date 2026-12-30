import activities from '../data/activities.json';
import items from '../data/items.json';
import careers from '../data/careers.json';
import balance from '../data/balance.json';
import events from '../data/events.json';
import dialogues from '../data/dialogues.json';
import characters from '../data/characters.json';
import years from '../data/grades.json';
import { FILES } from '../data/questions/index.ts';
import moved from '../data/questions/units-moved.json';
import units from '../data/questions/units.json';
import type { Activity, Career, Item, Life, NpcId, Question, Scene, Subj, Year } from '../types/index.ts';

export const ACT = activities as unknown as Activity[];
export const ITEMS = items as unknown as Item[];
export const CAREERS = careers as unknown as Career[];
export const BAL = balance;

/** Unit titles, by school year and subject. */
export const UNITS = units as unknown as Record<Year, Record<Subj, Record<string, string>>>;
/** Units were put into textbook order in version 7. Settings that name a unit follow it. */
export const newUnits = (l: string[]) => l.map((x) => (moved as Record<string, string>)[x] ?? x);
export interface Npc { id: string; name: string; adult: boolean; acts?: string[]; /** Activities and places where a first meeting makes sense. None: anywhere this friend goes. */ meetAt?: string[]; likes?: string; worry?: string; epiLove?: string; role: string; about: string; subj?: Subj; places?: string[]; look: Record<string, unknown>; epi?: string; epiNear?: string; dream?: string }
export const NPCS = characters as unknown as Npc[];
/** The meetings by appointment have no fixed words: they are put together when they happen (see MeetingSystem). */
export const SCENES: Scene[] = [...(events as unknown as Scene[]), ...NPCS.filter((n) => !n.adult).map((n) => ({ id: 'date_' + n.id, title: `${n.name}${(n.name.charCodeAt(n.name.length - 1) - 44032) % 28 ? '과' : '와'}의 약속`, kind: 'date', bg: 'park', who: [n.id], of: n.id, s: [] }))];
export interface Line { who: string; tier: number; when?: string; e: string; t: string }
export const LINES = dialogues as unknown as Line[];
/** Every question of every year. Only the study record may look a question up here: whatever is asked comes from `bank(year)`. */
let ALL: Question[] = FILES.flat() as unknown as Question[];
export let QMAP = new Map(ALL.map((q) => [q.id, q]));
const BASE = ALL;
export const YEARS = years.list as unknown as { grade: Year; name: string; subjects: Subj[]; learn: string[]; icon: string }[];
const split = (l: Question[]) => Object.fromEntries(YEARS.map(({ grade }) => [grade, l.filter((q) => q.g === grade && !q.old)])) as Record<Year, Question[]>;
let BY = split(ALL);
/** The one place questions are taken from. A year without questions gives none; another year's are never put in their place. */
export const bank = (y: Year): Question[] => BY[y] ?? [];
export const isYear = (y: unknown): y is Year => YEARS.some((x) => x.grade === y);
/** Teacher questions join the bank and are asked first. */
export function setTeacherBank(list: Question[]) {
  ALL = [...list.map((q) => (q.g ? q : { ...q, g: 5 as Year })), ...BASE];
  QMAP = new Map(ALL.map((q) => [q.id, q])); BY = split(ALL);
}
export const act = (id: string) => AMAP.get(id)!;
export const item = (id: string) => ITEMS.find((a) => a.id === id)!;
export const career = (id: string) => CAREERS.find((c) => c.id === id)!;
export const npc = (id: string) => NPCS.find((n) => n.id === id)!;
const SMAP = new Map(SCENES.map((s) => [s.id, s])), AMAP = new Map(ACT.map((a) => [a.id, a]));
export const sceneById = (id: string) => SMAP.get(id)!;
export const SUBJ: Subj[] = ['korean', 'math', 'social', 'science', 'english', 'practical', 'music', 'art'];
/** The six subjects that '여섯 과목' means. Music and art stand beside them. */
export const CORE: Subj[] = SUBJ.slice(0, 6);
export const LIFE: Life[] = ['body', 'focus', 'social2', 'create', 'duty', 'conf'];
export const FRIENDS: NpcId[] = ['siwoo', 'seoyeon', 'doyun', 'yuna', 'junho', 'harin'];
export const NAME: Record<string, string> = {
  korean: '국어', math: '수학', social: '사회', science: '과학', english: '영어', practical: '실과', music: '음악', art: '미술',
  body: '체력', focus: '집중력', social2: '사교성', create: '창의성', duty: '책임감', conf: '자신감',
  energy: '기력', stress: '스트레스', money: '소지금',
  siwoo: '시우 친밀도', seoyeon: '서연 친밀도', doyun: '도윤 친밀도', yuna: '유나 친밀도', junho: '준호 친밀도', harin: '하린 친밀도',
  rival: '시우의 경쟁심',
};
import MEAL from './../data/meals.json';
export interface Meal { id: string; name: string; price: number; desc: string; best?: boolean; free?: boolean; week: { energy: number; stress: number } }
export const MEALS = MEAL as Meal[];
export const meal = (id: string) => MEALS.find((m) => m.id === id) ?? MEALS[0];
export const CATS = { study: '학습', work: '아르바이트', self: '자기계발', rest: '휴식' };
