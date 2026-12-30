import activities from '../data/activities.json';
import items from '../data/items.json';
import careers from '../data/careers.json';
import balance from '../data/balance.json';
import events from '../data/events.json';
import dialogues from '../data/dialogues.json';
import characters from '../data/characters.json';
import korean from '../data/questions/korean.json';
import math from '../data/questions/math.json';
import social from '../data/questions/social.json';
import science from '../data/questions/science.json';
import english from '../data/questions/english.json';
import practical from '../data/questions/practical.json';
import music from '../data/questions/music.json';
import art from '../data/questions/art.json';
import moved from '../data/questions/units-moved.json';
import units from '../data/questions/units.json';
import type { Activity, Career, Item, Life, NpcId, Question, Scene, Subj } from '../types/index.ts';

export const ACT = activities as unknown as Activity[];
export const ITEMS = items as unknown as Item[];
export const CAREERS = careers as unknown as Career[];
export const BAL = balance;

export const UNITS = units as Record<Subj, Record<string, string>>;
/** Units were put into textbook order in version 7. Settings that name a unit follow it. */
export const newUnits = (l: string[]) => l.map((x) => (moved as Record<string, string>)[x] ?? x);
export interface Npc { id: string; name: string; adult: boolean; acts?: string[]; /** Activities and places where a first meeting makes sense. None: anywhere this friend goes. */ meetAt?: string[]; likes?: string; worry?: string; epiLove?: string; role: string; about: string; subj?: Subj; places?: string[]; look: Record<string, unknown>; epi?: string; epiNear?: string; dream?: string }
export const NPCS = characters as unknown as Npc[];
/** The meetings by appointment have no fixed words: they are put together when they happen (see MeetingSystem). */
export const SCENES: Scene[] = [...(events as unknown as Scene[]), ...NPCS.filter((n) => !n.adult).map((n) => ({ id: 'date_' + n.id, title: `${n.name}${(n.name.charCodeAt(n.name.length - 1) - 44032) % 28 ? '과' : '와'}의 약속`, kind: 'date', bg: 'park', who: [n.id], of: n.id, s: [] }))];
export interface Line { who: string; tier: number; when?: string; e: string; t: string }
export const LINES = dialogues as unknown as Line[];
export let BANK: Question[] = [korean, math, social, science, english, practical, music, art].flat() as unknown as Question[];
export let QMAP = new Map(BANK.map((q) => [q.id, q]));
const BASE = BANK;
/** Teacher questions join the bank and are asked first. */
export function setTeacherBank(list: Question[]) {
  BANK = [...list, ...BASE];
  QMAP = new Map(BANK.map((q) => [q.id, q]));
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
