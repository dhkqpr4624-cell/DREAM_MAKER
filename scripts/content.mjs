// Compiles the editable text in content/ into the JSON in src/data/, and stops on any mistake.
import fs from 'node:fs';
import { MATH_UNITS, mathBank } from './mathbank.mjs';
import { UNITS3, UNITS4, UNITS6, math3, math4, math6 } from './mathbank-grades.mjs';
const errs = [], ROOT = new URL('../', import.meta.url), read = (f) => fs.readFileSync(new URL('content/' + f, ROOT), 'utf8');
const write = (f, x) => fs.writeFileSync(new URL('src/data/' + f, ROOT), JSON.stringify(x));
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };
const shuffle = (n, seed) => { const a = [...Array(n).keys()]; let h = hash(seed); for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PRE = { music: 'mu', art: 'ar', korean: 'ko', math: 'ma', social: 'so', science: 'sc', english: 'en', practical: 'pr' }, units = {}, moved = {}, all = [];
function build(s, u, t, q, body, e, fig, i, key = u) {
  const id = `${PRE[s]}${key}-${String(i).padStart(3, '0')}`, o = { id, s, u, t: '', q, a: [], e, src: 'provisional' };
  const bad = (m) => errs.push(`${id} "${q.slice(0, 30)}": ${m}`);
  if (fig) o.fig = fig;
  if (!q || !e) bad('missing question or explanation');
  if (t === 'c') { const cs = body; if (cs.length < 3 || new Set(cs).size !== cs.length) bad('choices repeat or are too few'); const p = shuffle(cs.length, id + q); o.t = 'choice'; o.c = p.map((k) => cs[k]); o.a = [p.indexOf(0)]; }
  else if (t === 'n') { o.t = 'number'; o.a = [body[0]]; if (!/^\d+(\.\d+)?(\/\d+)?$/.test(body[0])) bad('not a number: ' + body[0]); }
  else if (t === 's') { o.t = 'short'; o.a = body; }
  else if (t === 'o') { let p = shuffle(body.length, id + q), k = 0; while (p.every((x, j) => x === j)) p = shuffle(body.length, id + q + ++k); o.t = 'order'; o.c = p.map((x) => body[x]); o.a = body.map((_, x) => p.indexOf(x)); if (body.length < 3) bad('order needs 3 items'); }
  else if (t === 'm') { const pr = body.map((x) => x.split('=')); if (pr.some((x) => x.length !== 2) || pr.length < 3) bad('match pairs'); let p = shuffle(pr.length, id + q), k = 0; while (p.every((x, j) => x === j)) p = shuffle(pr.length, id + q + ++k); o.t = 'match'; o.c = pr.map((x) => x[0].trim()); o.r = p.map((x) => pr[x][1]?.trim()); o.a = pr.map((_, x) => p.indexOf(x)); }
  else bad('unknown type ' + t);
  return o;
}
/** The subjects of each grade, and the textbooks that were used: [first term, second term], or one book for the year. */
const GRADES = JSON.parse(fs.readFileSync(new URL('src/data/grades.json', ROOT))).list, BOOKS = JSON.parse(read('questions/books.json')), MATHS = { 3: [UNITS3, math3], 4: [UNITS4, math4], 5: [MATH_UNITS, mathBank], 6: [UNITS6, math6] };
/** "이에요" after a final consonant and "예요" after a vowel, by how the number is read aloud. */
const be = (e) => e.replace(/(\d+)(?:\/(\d+))?((?: ?(?:cm³|cm²|cm|kg|km|mL|L|g|m))?)(이에요|예요)/g, (all, a, b, unit) => (unit ? all : `${a}${b ? '/' + b : ''}${/[013678]$/.test(a) ? '이에요' : '예요'}`));
/** The other particles after a number, a mixed number or a fraction: "2과 1/4" is read 이와, "48를" 사십팔을. */
const PAIR = [['과', '와'], ['은', '는'], ['을', '를'], ['이', '가']], josa = (t) => t.replace(/(?<![\d./])(\d+)(\/\d+)?(과|와|은|는|을|를|이|가)(?=\s)/g, (all, a, b, p) => { const l = PAIR.find((x) => x.includes(p)), last = /[013678]$/.test(a); return `${a}${b ?? ''}${l[last ? 0 : 1]}`; }).replace(/(\d+)\(으\)로/g, (all, a) => a + (/[036]$/.test(a) ? '으로' : '로'));
const tidy = (o) => { o.q = josa(o.q); o.e = josa(o.e); if (o.c) o.c = o.c.map(josa); if (o.r) o.r = o.r.map(josa); return o; };
for (const { grade, subjects } of GRADES) for (const s of subjects) {
  const out = [], pre = grade === 5 ? '' : `g${grade}-`; (units[grade] ??= {})[s] = {}; let u = '', key = '', lc = '', pg = '';
  const book = (unit) => { const b = BOOKS[grade][s]; return Array.isArray(b) ? b[+unit[0] - 1] : b; };
  const put = (t, q, body, e, fig, d, unit = u, k = key, label = lc, page = pg) => { const o = tidy(build(s, unit, t, q, body, e, fig, out.length + 1, k)); o.id = pre + o.id; o.g = grade; o.sem = +unit[0]; o.lc = label || units[grade][s][unit]; if (d) o.d = +d; /* A unit marked (보충) is not in the year's textbooks. Its questions stay readable for old records but are not asked. */ if (/\(보충\)$/.test(units[grade][s][unit] ?? '')) o.old = 1; o.ref = [book(unit), page || '']; out.push(o); if (!units[grade][s][unit]) errs.push(`${o.id}: no unit ${unit}`); if (grade !== 5 && !d) errs.push(`${o.id}: no level`); };
  if (s === 'math') { const [names, bank] = MATHS[grade]; units[grade].math = names; bank().forEach((x) => put(x.t, x.q, Array.isArray(x.a) ? x.a : [x.a], be(x.e), x.fig, x.d, x.u, x.u, x.L, x.pg)); }
  else for (const [n, raw] of read(`questions/g${grade}/${s}.txt`).split('\n').entries()) {
    const at = `g${grade}/${s}.txt:${n + 1}`;
    // "## learning content @pages" opens a part of a unit; the pages are those of the book named in books.json.
    if (raw.startsWith('## ')) { const m = raw.match(/^## (.+?)(?: @([\d-]+))?$/); lc = m[1]; pg = m[2] ?? ''; continue; }
    if (raw.startsWith('#')) { /* "2-5=2-3 title": unit 2-5 of the textbook, whose older question ids still say 2-3. */ const m = raw.match(/^# (\d-\d)(?:=(\d-\d))? (.+)$/); if (!m) { errs.push(at); continue; } u = m[1]; key = m[2] ?? m[1]; lc = pg = ''; if (units[grade][s][u] && units[grade][s][u] !== m[3]) errs.push(`${at}: unit ${u} has two names`); units[grade][s][u] = m[3]; if (m[2] && m[2] !== u) moved[`${s}:${key}`] = `${s}:${u}`; continue; }
    if (!raw.trim()) continue;
    const p = raw.split('|'); if (p.length !== 4) { errs.push(`${at} has ${p.length} fields`); continue; }
    let [t, q, a, e] = p, fig; q = q.replace(/^\[fig:([^\]]+)\]/, (_, f) => { fig = f; return ''; });
    // The digit after the type is the level: 1 recall, 2 understanding, 3 use, 4 reasoning.
    const m = t.match(/^([csnom])([1-4])?$/); if (!m) { errs.push(`${at}: type ${t}`); continue; } t = m[1];
    const body = t === 's' ? a.split(';') : t === 'o' ? a.split(' > ') : t === 'n' ? [a] : a.split(' / ');
    put(t, q, body.map((x) => x.trim()), e, fig, m[2]);
  }
  units[grade][s] = Object.fromEntries(Object.entries(units[grade][s]).sort());
  const dup = out.map((x) => x.q + (x.fig ?? '') + (x.t === 'order' ? [...x.c].sort().join() : '')).filter((x, i, l) => l.indexOf(x) !== i); if (dup.length) errs.push(`g${grade} ${s}: repeated question: ${dup.join(' / ')}`);
  fs.mkdirSync(new URL(`src/data/questions/g${grade}/`, ROOT), { recursive: true });
  write(`questions/g${grade}/${s}.json`, out); all.push(...out);
}
{ const ids = all.map((x) => x.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i); if (twice.length) errs.push('question ids repeat: ' + twice.join(', ')); }
write('questions/units.json', units); write('questions/units-moved.json', moved);

// ---- scenes ----
const EX = ['normal', 'happy', 'laugh', 'sad', 'worry', 'angry', 'surprise', 'think', 'shy', 'tired'];
const chars = JSON.parse(read('characters.json')), PALS = chars.filter((c) => !c.adult).map((c) => c.id), names = new Set([...chars.map((c) => c.id), 'me', '-', 'kidA', 'kidB']), items = new Set(JSON.parse(fs.readFileSync(new URL('src/data/items.json', ROOT))).map((i) => i.id));
const FXK = /^((korean|math|social|science|english|practical|music|art|body|focus|soc|create|duty|conf|energy|stress|money|siwoo|seoyeon|doyun|yuna|junho|harin|rival)[+-]\d+|flag:\w+|unflag:\w+|met:\w+|item:\w+|exp:\w+)$/;
const fx = (s, at) => { for (const t of s.split(/\s+/).filter(Boolean)) { if (!FXK.test(t)) errs.push(`${at}: unknown effect "${t}"`); if (t.startsWith('item:') && !items.has(t.slice(5))) errs.push(`${at}: no item ${t}`); } return s.trim(); };
const scenes = [], opt = (a) => { const m = a.trim().match(/^\[(\w+)\]\s*(.+)$/); return m ? { t: m[2], on: m[1] } : { t: a.trim() }; };
/** One shared story becomes six, one for each friend. "npc" is that friend; a line that begins with +name belongs to that friend alone. */
const CODE = { junho: 'JH', siwoo: 'SY', seoyeon: 'JA', harin: 'MJ', yuna: 'YN', doyun: 'DY' };
const expand = (text) => text.split(/^(?=@)/m).flatMap((b) => { if (!b.startsWith('@@')) return [b]; return PALS.map((p) => b.replace(/^@@(\w+)/, `@v3_$1_${p}`).split('\n').filter((l) => !/^\+\w+:/.test(l) || l.startsWith('+' + p + ':')).join('\n').replace(/^\+/gm, '').replace(/^(\s*)npc:/gm, `$1${p}:`).replace(/v3_npc/g, 'v3_' + CODE[p]).replace(/_npc\b/g, '_' + p).replace(/\bnpc\+/g, p + '+').replace(/ \| /, ` who=${p} | `)); }).join('');
for (const f of fs.readdirSync(new URL('content/scenes/', ROOT)).sort()) {
  let cur = null, box = null, ch = null, qz = null, iff = null, sub = null;
  for (const [n, raw] of expand(read('scenes/' + f)).split('\n').entries()) {
    const at = `${f}:${n + 1}`, line = raw.trimEnd(); if (!line.trim() || line.startsWith('//')) continue;
    if (line.startsWith('@')) {
      const m = line.match(/^@(\w+)\s+kind=(\w+)\s+bg=(\w+)((?:\s+\w+=(?:\[[^\]]*\]|\S+))*)\s*\|\s*([^|]+)$/); if (!m) { errs.push(`${at}: bad header`); continue; }
      const x = Object.fromEntries([...m[4].matchAll(/(\w+)=\[([^\]]*)\]|(\w+)=(\S+)/g)].map((k) => [k[1] ?? k[3], k[2] ?? k[4]]));
      cur = { id: m[1], kind: m[2], bg: m[3], title: m[5], who: [], s: [] }; if (x.when) cur.when = x.when; if (x.prev) cur.prev = x.prev; if (x.not) cur.not = x.not; if (x.cd) cur.cd = +x.cd; if (x.mood) cur.mood = x.mood; if (x.at) cur.at = x.at.split(','); if (x.log) cur.log = 1; if (x.who) cur.of = x.who; sub = null;
      scenes.push(cur); box = cur.s; ch = null; qz = null; continue;
    }
    const inner = line.startsWith('  '), t = line.trim();
    if (!inner && !t.startsWith('?') && !t.startsWith('=')) { box = cur.s; ch = null; qz = null; }
    // A question inside an answer: "?" indented by two, its lines by four.
    if (line.startsWith('  ?') && ch) { const [a, b = ''] = t.slice(1).split('|'), last = ch.c[ch.c.length - 1]; if (!sub || sub.of !== last) { sub = { of: last, c: { c: [] } }; last.s.push(sub.c); } const o = { ...opt(a), fx: fx(b, at), s: [] }; sub.c.c.push(o); box = o.s; continue; }
    if (t.startsWith('?')) { sub = null; const [a, b = ''] = t.slice(1).split('|'); if (!ch) { ch = { c: [] }; (qz ? box : cur.s).push(ch); } const o = { ...opt(a), fx: fx(b, at), s: [] }; ch.c.push(o); box = o.s; continue; }
    if (t.startsWith('!quiz')) { const [, s, k] = t.split(/\s+/); if (s !== 'all' && !PRE[s]) errs.push(`${at}: quiz subject`); qz = { q: [s, +k], ok: [], ng: [] }; box.push(qz); continue; }
    if (t.startsWith('!if')) { const o = { if: t.split(/\s+/)[1], s: [], e: [] }; cur.s.push(o); box = o.s; iff = o; ch = null; continue; } if (t === '=else') { box = iff.e; continue; }
    if (t === '=ok') { box = qz.ok; continue; } if (t === '=ng') { box = qz.ng; continue; }
    if (t.startsWith('!fx')) { box.push({ fx: fx(t.slice(3), at) }); continue; }
    if (t.startsWith('!bg')) { box.push({ bg: t.split(/\s+/)[1] }); continue; }
    const m = t.match(/^([\w-]+\??)(?::(\w+))?\|\s*(.+)$/); if (!m) { errs.push(`${at}: cannot read "${t.slice(0, 40)}"`); continue; }
    const id = m[1].replace('?', ''); if (!names.has(id)) errs.push(`${at}: unknown speaker ${m[1]}`); if (m[2] && !EX.includes(m[2])) errs.push(`${at}: unknown expression ${m[2]}`);
    if (id !== 'me' && id !== '-' && !id.startsWith('kid') && !cur.who.includes(id)) cur.who.push(id);
    box.push({ l: [m[1], m[2] ?? 'normal', m[3]] });
  }
}
const ids = new Set(scenes.map((s) => s.id)); if (ids.size !== scenes.length) errs.push('scene ids repeat');
for (const s of scenes) for (const p of [...(s.prev?.split(',') ?? []), ...(s.not?.split(',') ?? [])]) if (!ids.has(p)) errs.push(`${s.id}: no scene ${p}`);
write('events.json', scenes); write('characters.json', chars);
// ---- daily lines ----
const lines = []; let who = '';
for (const [n, raw] of read('lines.txt').split('\n').entries()) {
  if (raw.startsWith('#')) { who = raw.slice(1).trim(); if (!names.has(who)) errs.push(`lines:${n + 1} ${who}`); continue; } if (!raw.trim()) continue;
  const p = raw.split('|'); if (p.length !== 4 || !EX.includes(p[2])) { errs.push(`lines.txt:${n + 1}`); continue; }
  const o = { who, tier: +p[0], e: p[2], t: p[3].trim() }; if (p[1].trim()) o.when = p[1].trim(); lines.push(o);
}
write('dialogues.json', lines);
// ---- careers ----
const json = (f) => JSON.parse(fs.readFileSync(new URL('src/data/' + f, ROOT))), TAGS = new Set(json('activities.json').flatMap((a) => a.tags)), FAIRS = new Set(json('contests.json').list.map((c) => c.id));
const careers = read('careers.txt').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l, i) => {
  const p = l.split('|').map((x) => x.trim()); if (p.length !== 12) { errs.push(`careers.txt line ${i + 1}: ${p.length} fields`); return null; }
  const kv = (s) => Object.fromEntries(s.split(/\s+/).filter(Boolean).map((t) => { const m = t.match(/^(\w+?)(\d+)$/); return [m[1] === 'soc' ? 'social2' : m[1], +m[2]]; }));
  const acts = p[6].split(/\s+/).filter(Boolean).map((x) => { const [k, v] = x.split(':'); if (!TAGS.has(k) || !(+v > 0)) errs.push(`careers.txt ${p[0]}: no activity "${x}"`); return [k, +v]; }), ft = p[10].match(/^(\w+):(\d+)$/);
  if (p[0] !== 'none' && (!acts.some(([k]) => k.startsWith('self')) || acts.length < 2)) errs.push(`careers.txt ${p[0]}: needs self-development and practical experience`); if (p[10] && (!ft || !FAIRS.has(ft[1]))) errs.push(`careers.txt ${p[0]}: contest`);
  return { id: p[0], name: p[1], scene: p[2], cos: p[3], ac: kv(p[4]), life: kv(p[5]), acts, ...(ft ? { feat: [ft[1], +ft[2]] } : {}), type: p[11], desc: p[7], story: p[8], line: p[9], tier: 0 };
}).filter(Boolean);
if (careers.length !== 41) errs.push(`careers: ${careers.length}, expected 41`);
write('careers.json', careers);
// ---- meetings by appointment ----
const meets = { place: {}, me: { hi: {}, bye: {} }, npc: {} }, TIERS = ['a', 'f', 'c', 'l']; let sec = null;
const said = (t, at) => { const [e, x] = t; if (!EX.includes(e) || !x) errs.push(`dates.txt:${at} "${t.join('|')}"`); return [e, x]; };
for (const [i, raw] of read('dates.txt').split('\n').entries()) {
  const l = raw.trim(), n = i + 1; if (!l || l.startsWith('//')) continue;
  const p = l.split('|').map((x) => x.trim());
  if (l.startsWith('@place ')) { sec = meets.place[p[0].slice(7).trim()] = { in: p[1], ask: p[2], c: [] }; continue; }
  if (l.startsWith('@me ')) { sec = meets.me[l.slice(4).trim()]; continue; }
  if (l.startsWith('@npc ')) { sec = meets.npc[l.slice(5).trim()] = { hi: { a: [], f: [], c: [], l: [] }, bye: { a: [], f: [], c: [], l: [] }, at: {}, career: [], life: [], love: [] }; continue; }
  if (l.startsWith('- ')) { if (p.length !== 3) errs.push(`dates.txt:${n}`); sec.c.push({ t: p[0].slice(2), r: p[1], fx: p[2] }); continue; }
  const h = p[0].split(' ');
  if (TIERS.includes(h[0])) { (sec[h[0]] ??= []).push(said(p.slice(1), n)); continue; }
  if (h[0] === 'hi' || h[0] === 'bye') { sec[h[0]][h[1]].push(said(p.slice(1), n)); continue; }
  if (h[0] === 'at') { sec.at[h[1]] = said(p.slice(1), n); continue; }
  if (!['career', 'life', 'love'].includes(h[0])) { errs.push(`dates.txt:${n} ${h[0]}`); continue; }
  const [first, ...rest] = l.split('||').map((x) => x.split('|').map((y) => y.trim()));
  if (rest.length < 2 || rest.some((r) => r.length !== 3)) errs.push(`dates.txt:${n} answers`);
  sec[h[0]].push({ l: said(first.slice(1), n), c: rest.map(([t, e, r]) => ({ t, r: said([e, r], n) })) });
}
for (const [f, x] of Object.entries(meets.npc)) { for (const k of Object.keys(meets.place)) if (!x.at[k]) errs.push(`dates.txt ${f}: nothing to say at ${k}`); for (const t of TIERS) if (x.hi[t].length < 2 || x.bye[t].length < 2) errs.push(`dates.txt ${f}: ${t}`); }
write('meetings.json', meets);
// ---- what may become of the friends ----
const jobs = {}; for (const [i, raw] of read('npc-jobs.txt').split('\n').entries()) { if (!raw.trim() || raw.startsWith('//')) continue; const p = raw.split('|').map((x) => x.trim()); if (p.length !== 7 || !careers.some((c) => c.id === p[1]) || !(+p[2] > 0)) errs.push(`npc-jobs.txt:${i + 1}`); (jobs[p[0]] ??= []).push({ id: p[1], w: +p[2], up: p[3].split(',').map((x) => x.trim()).filter(Boolean).map((x) => { const j = x.lastIndexOf('*'); return [x.slice(0, j), +x.slice(j + 1)]; }), ...(p[4] ? { near: p[4], epi: p[5], love: p[6] } : {}) }); }
write('npc-jobs.json', jobs);
const cnt = (k) => scenes.filter((s) => s.kind === k).length;
console.log(`questions ${all.length} (${GRADES.map(({ grade }) => 'grade ' + grade + ': ' + all.filter((q) => q.g === grade).length).join(', ')}) | figures ${all.filter((q) => q.fig).length} | scenes: random ${cnt('random')}, story ${cnt('story')}, main ${cnt('main')}, season ${cnt('season')}, meet ${cnt('meet')}, routes ${cnt('route')}, shared ${cnt('chat') + cnt('heart')}, journey ${scenes.filter((s) => s.id.startsWith('v3_S')).length}, adults ${cnt('adult')} | lines ${lines.length} | careers ${careers.length}`);
if (errs.length) { console.error(errs.slice(0, 40).join('\n')); process.exit(1); }
