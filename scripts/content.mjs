// Compiles the editable text in content/ into the JSON in src/data/, and stops on any mistake.
import fs from 'node:fs';
import { MATH_UNITS, mathBank } from './mathbank.mjs';
const errs = [], ROOT = new URL('../', import.meta.url), read = (f) => fs.readFileSync(new URL('content/' + f, ROOT), 'utf8');
const write = (f, x) => fs.writeFileSync(new URL('src/data/' + f, ROOT), JSON.stringify(x));
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };
const shuffle = (n, seed) => { const a = [...Array(n).keys()]; let h = hash(seed); for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PRE = { korean: 'ko', math: 'ma', social: 'so', science: 'sc', english: 'en', practical: 'pr' }, units = {}, all = [];
function build(s, u, t, q, body, e, fig, i) {
  const id = `${PRE[s]}${u}-${String(i).padStart(3, '0')}`, o = { id, s, u, t: '', q, a: [], e, src: 'provisional' };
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
for (const s of Object.keys(PRE)) {
  const out = []; units[s] = {}; let u = '';
  if (s === 'math') { units.math = MATH_UNITS; mathBank().forEach((x, i) => out.push(build('math', x.u, x.t, x.q, Array.isArray(x.a) ? x.a : [x.a], x.e, x.fig, i + 1))); }
  else for (const [n, raw] of read(`questions/${s}.txt`).split('\n').entries()) {
    if (raw.startsWith('#')) { const m = raw.match(/^# (\d-\d) (.+)$/); u = m[1]; units[s][u] = m[2]; continue; }
    if (!raw.trim()) continue;
    const p = raw.split('|'); if (p.length !== 4) { errs.push(`${s}.txt:${n + 1} has ${p.length} fields`); continue; }
    let [t, q, a, e] = p, fig; q = q.replace(/^\[fig:([^\]]+)\]/, (_, f) => { fig = f; return ''; });
    const body = t === 's' ? a.split(';') : t === 'o' ? a.split(' > ') : t === 'n' ? [a] : a.split(' / ');
    out.push(build(s, u, t, q, body.map((x) => x.trim()), e, fig, out.length + 1));
  }
  const dup = out.map((x) => x.q + (x.fig ?? '')).filter((x, i, l) => l.indexOf(x) !== i); if (dup.length) errs.push(`${s}: repeated question: ${dup.join(' / ')}`);
  write(`questions/${s}.json`, out); all.push(...out);
}
write('questions/units.json', units);

// ---- scenes ----
const EX = ['normal', 'happy', 'laugh', 'sad', 'worry', 'angry', 'surprise', 'think', 'shy', 'tired'];
const chars = JSON.parse(read('characters.json')), PALS = chars.filter((c) => !c.adult).map((c) => c.id), names = new Set([...chars.map((c) => c.id), 'me', '-', 'kidA', 'kidB']), items = new Set(JSON.parse(fs.readFileSync(new URL('src/data/items.json', ROOT))).map((i) => i.id));
const FXK = /^((korean|math|social|science|english|practical|body|focus|soc|create|duty|conf|energy|stress|money|siwoo|seoyeon|doyun|yuna|junho|harin|rival)[+-]\d+|flag:\w+|unflag:\w+|met:\w+|item:\w+|exp:\w+)$/;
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
const careers = read('careers.txt').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l, i) => {
  const p = l.split('|').map((x) => x.trim()); if (p.length !== 10) { errs.push(`careers.txt line ${i + 1}: ${p.length} fields`); return null; }
  const kv = (s) => Object.fromEntries(s.split(/\s+/).filter(Boolean).map((t) => { const m = t.match(/^(\w+?)(\d+)$/); return [m[1] === 'soc' ? 'social2' : m[1], +m[2]]; }));
  const e = p[6].match(/^(\w+):(\d+)$/); return { id: p[0], name: p[1], scene: p[2], cos: p[3], ac: kv(p[4]), life: kv(p[5]), ...(e ? { exp: [e[1], +e[2]] } : {}), desc: p[7], story: p[8], line: p[9], tier: 0 };
}).filter(Boolean);
if (careers.length !== 40) errs.push(`careers: ${careers.length}, expected 40`);
write('careers.json', careers);
const cnt = (k) => scenes.filter((s) => s.kind === k).length;
console.log(`questions ${all.length} (${Object.keys(PRE).map((s) => s + ' ' + all.filter((q) => q.s === s).length).join(', ')}) | figures ${all.filter((q) => q.fig).length} | scenes: random ${cnt('random')}, story ${cnt('story')}, main ${cnt('main')}, season ${cnt('season')}, meet ${cnt('meet')}, routes ${cnt('route')}, shared ${cnt('chat') + cnt('heart')}, journey ${scenes.filter((s) => s.id.startsWith('v3_S')).length}, adults ${cnt('adult')} | lines ${lines.length} | careers ${careers.length}`);
if (errs.length) { console.error(errs.slice(0, 40).join('\n')); process.exit(1); }
