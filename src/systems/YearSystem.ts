import type { Activity, Career, Game, Subj, Year } from '../types/index.ts';
import Y from '../data/grades.json';
import { YEARS } from './data.ts';
/** School years: which subjects are studied, and what stands in for practical arts, which begins in year 5. The year is part of the save and has nothing to do with how many months have gone by. */
type G = Pick<Game, 'grade'>;
export const yearInfo = (y: Year) => YEARS.find((x) => x.grade === y) ?? YEARS.find((x) => x.grade === 5)!;
export const subjects = (y: Year): Subj[] => yearInfo(y).subjects;
/** The main subjects of the year ("all subjects" in a career). Music and art stand beside them. */
export const core = (y: Year): Subj[] => subjects(y).filter((s) => s !== 'music' && s !== 'art');
export const studies = (y: Year, s: string) => (subjects(y) as string[]).includes(s);
export const COUNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];
const SWAP = Y.noPractical as { any: Subj; career: Record<string, Subj>; activity: Record<string, Subj[]> };
/** The ability that is really meant: practical arts becomes science in a year that has no practical arts. */
export const real = (g: G, k: string): string => (k === 'practical' && !studies(g.grade, k) ? SWAP.any : k);
/** The same for a list, without naming one ability twice. */
export function reals(g: G, l: string[]): string[] {
  if (!l.includes('practical') || studies(g.grade, 'practical')) return l;
  const rest = l.filter((k) => k !== 'practical'), into = [SWAP.any, 'math', 'art'].find((k) => !rest.includes(k)); return l.flatMap((k) => (k === 'practical' ? (into ? [into] : []) : [k]));
}
/** The subjects an activity asks about, and the units of this year that suit it. */
export const subjOf = (g: G, a: Activity): Subj[] => (a.subj.every((s) => studies(g.grade, s)) ? a.subj : SWAP.activity[a.id] ?? a.subj.filter((s) => studies(g.grade, s)));
export const topicsOf = (g: G, a: Activity): string[] => (g.grade === 5 ? a.topics : (Y.topics as unknown as Record<string, Record<string, string[]>>)[g.grade]?.[a.id]) ?? [];
/** An activity that this year does not have at all. */
export const absent = (g: G, a: Activity) => a.cat === 'study' && !!a.subj.length && !a.subj.some((s) => studies(g.grade, s));
/** What a career asks of the subjects. A job that rests on practical arts asks for a related subject instead, at the same height. */
export function wants(g: G, c: Career): Career['ac'] {
  const v = c.ac.practical; if (v === undefined || studies(g.grade, 'practical')) return c.ac;
  const { practical, ...rest } = c.ac as Partial<Record<string, number>>, into = SWAP.career[c.id] ?? SWAP.any; void practical; return { ...rest, [into]: Math.max(rest[into] ?? 0, v) } as Career['ac'];
}
/** Teacher settings name a unit by year; year 5 keeps the names it always had. */
export const offKey = (y: Year, s: string, u: string) => `${y === 5 ? '' : y + '/'}${s}:${u}`;
/** What a friend is good at, in words this year uses. */
export const roleOf = (g: G, role: string) => (studies(g.grade, 'practical') ? role : role.replace('실과', '요리'));
