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
import units from '../data/questions/units.json';
import type { Activity, Career, Item, Life, NpcId, Question, Scene, Subj } from '../types/index.ts';

export const ACT = activities as unknown as Activity[];
export const ITEMS = items as unknown as Item[];
export const CAREERS = careers as unknown as Career[];
export const BAL = balance;
export const SCENES = events as unknown as Scene[];
export const UNITS = units as Record<Subj, Record<string, string>>;
export interface Npc { id: string; name: string; adult: boolean; acts?: string[]; /** Activities and places where a first meeting makes sense. None: anywhere this friend goes. */ meetAt?: string[]; likes?: string; worry?: string; epiLove?: string; role: string; about: string; subj?: Subj; places?: string[]; look: Record<string, unknown>; epi?: string; epiNear?: string; dream?: string }
export const NPCS = characters as unknown as Npc[];
export interface Line { who: string; tier: number; when?: string; e: string; t: string }
export const LINES = dialogues as unknown as Line[];
export let BANK: Question[] = [korean, math, social, science, english, practical].flat() as unknown as Question[];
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
export const SUBJ: Subj[] = ['korean', 'math', 'social', 'science', 'english', 'practical'];
export const LIFE: Life[] = ['body', 'focus', 'social2', 'create', 'duty', 'conf'];
export const FRIENDS: NpcId[] = ['siwoo', 'seoyeon', 'doyun', 'yuna', 'junho', 'harin'];
export const NAME: Record<string, string> = {
  korean: '국어', math: '수학', social: '사회', science: '과학', english: '영어', practical: '실과',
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
