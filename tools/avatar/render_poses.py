"""Renders tools/avatar/poses.py through the supplied body, hair and outfit generators and packs semantic role maps.
  python3 tools/avatar/render_poses.py --pilot            contact sheet in /tmp/v
  python3 tools/avatar/render_poses.py --pack <avatar-studio folder>   writes assets/avatar/*.png
Maps are 8-bit grey: the value is the palette role; +64 marks arms, which stay in front of a desk or counter."""
import json, math, sys, os
from pathlib import Path
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE / 'rig'), str(HERE)]
import generate as G, generate_hair as GH, generate_outfits as GO
from hair_raster import HairRaster
from hair_designs import DESIGNS as HAIR
from outfit_designs import DESIGNS as FITS, SKIRTS, LOWERS, COATS, TOPS
from poses import POSES
OUT = HERE.parents[1] / 'assets/avatar'; DIRS = ['SE', 'SW', 'NE', 'NW']; D8 = G.D; ARM = 64
GROUPS = {'seat': ['Sit', 'Read', 'Write', 'Think', 'Type', 'SitTalk', 'Drink', 'Relax', 'SitWin', 'SitFail', 'SitSigh', 'Sleep'], 'work': ['Talk', 'Prep', 'Knead', 'Stir', 'Serve', 'Register', 'Sweep', 'Shelf', 'Paint', 'Exercise', 'Ball', 'Guitar', 'Water', 'Point', 'Pour', 'Tool'], 'react': ['Carry', 'Tray', 'Win', 'Nod', 'FailHead', 'FailSlump', 'Scratch', 'Pant', 'Wave']}
seg, lerp = GO.seg, G.lerp
class PRaster(HairRaster):
    def box(self, p, h, rot, part):
        """Oriented box by slab intersection along the camera ray."""
        ya, pi, ro = rot; cy, sy, cp, sp, cr, sr = math.cos(ya), math.sin(ya), math.cos(pi), math.sin(pi), math.cos(ro), math.sin(ro)
        M = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
        sx, sY, d = self.project(p); r = float(np.linalg.norm(h)) + 1; from hair_raster import X, Y, P, C
        sl = np.s_[max(0, int(sY - r)):min(80, int(sY + r + 1)), max(0, int(sx - r)):min(80, int(sx + r + 1))]; dx = X[sl] - sx; dy = Y[sl] - sY
        o = np.stack([dx * self.c - dy * P * self.s, -dy * C, dx * self.s + dy * P * self.c]); v = np.array([-C * self.s, P, C * self.c]); lo = np.einsum('ji,jkl->ikl', M, o); lv = M.T @ v
        t0 = np.full(dx.shape, -1e9); t1 = np.full(dx.shape, 1e9); ax = np.zeros(dx.shape, int)
        for i in range(3):
            if abs(lv[i]) < 1e-6: t1 = np.where(np.abs(lo[i]) > h[i], -1e9, t1); continue
            a = (-h[i] - lo[i]) / lv[i]; b = (h[i] - lo[i]) / lv[i]; n = np.minimum(a, b); f = np.maximum(a, b); t0 = np.maximum(t0, n); ax = np.where(f < t1, i, ax); t1 = np.minimum(t1, f)
        z = d + t1; hit = (t1 >= t0) & (z > self.z[sl]); role = np.zeros(dx.shape, np.uint8)
        for i in range(3):
            n = M[:, i] * np.sign(lv[i] if lv[i] else 1); li = -.48 * (n[0] * self.c + n[2] * self.s) + .72 * n[1] + .5 * (n[2] * self.c - n[0] * self.s); role[ax == i] = 6 if li > .75 else 5 if li > .5 else 4 if li > .1 else 3
        self.z[sl][hit] = z[hit]; self.part[sl][hit] = part; self.role[sl][hit] = role[hit]
class Slot:
    """Same fields the supplied Slot classes offer, built from a new pose instead of a stored one."""
    def __init__(s, name, d, f):
        fn, fps, motion = POSES[name]; b = fn(f); s.pose = b; s.name = name; s.mode = motion; s.d = d; s.f = f; s.yaw = math.radians(D8.index(d) * 45); ps = b['parts']; r = G.Raster(s.yaw); h = next(p for p in ps if p['pid'] == 1)
        hx, hy, _ = r.project(h['p']); dx, dy = round(hx) - hx, round(hy) - hy; h['p'] = (np.array(h['p']) + [dx * r.c - dy * G.P * r.s, -dy * G.C, dx * r.s + dy * G.P * r.c]).tolist()
        s.parts = ps; s.head = h; s.chest = ps[0]; s.waist = ps[1]; s.arm = {k: [p for p in ps if p['pid'] == k] for k in (4, 5)}; s.leg = {k: [p for p in ps if p['pid'] == k] for k in (6, 7)}; s.headonly = b.get('headonly'); s.seated = b.get('seated')
        for p in ps:
            if not s.headonly or p['pid'] == 1: r.primitive(p)
        H = np.array(h['p']); c = np.array(s.chest['p']); n = H * .72 + c * .28 if s.pose['chin'] else H + [0, -8, 0]
        if not s.headonly: r.ell(n, (3.45, 4.6, 3.2), 8, .05)
        for side in (-1, 1): r.ell(H + [side * 8.1, -1.3, -.15], (1.65, 2.5, 1.65), 1, .2)
        s.body = r; s.near = 4 if r.s >= 0 else 5; s.cache = {}; s.body_depth = np.pad(r.z, 8, constant_values=-1e5); s.body_part = np.pad(r.part, 8)
    def phase(s, p): return GO.MOTION[p][0 if s.mode == 'Idle' else 1] * math.sin(2 * math.pi * s.f / 8 - 1.25)
class HS:  # what generate_hair.render needs
    def __init__(h, s): h.head = np.array(s.head['p']); h.yaw = s.yaw; h.f = s.f; h.mode = s.mode; h.body_depth = s.body_depth; h.body_part = s.body_part
def lower(s, slot):
    low = s['lower']
    if not slot.seated or low not in SKIRTS: return GO0['lower'](s, slot)
    # A skirt on a seated body: it lies over the lap and falls from the knees.
    g = GO.FastRaster(slot.yaw); w = slot.waist; wy = w['p'][1]; hem, r = SKIRTS[low]; g.primitive(w, .9, lambda x, y, z: y < wy + 2.4, part=10); k = []
    for pid, ss in slot.leg.items(): g.capsule(ss[0]['a'], ss[0]['b'], 4.9, 4.5, 10, .3); k.append(np.array(ss[0]['b']))
    m = (k[0] + k[1]) / 2; hips = np.array(w['p']) + [0, -2.6, 1.5]; g.capsule(hips, m, 4.8, 4.4, 10, .3); drop = max(0, (15 - hem) / 11)
    if drop > .15:
        for a in (k[0], k[1], m): g.capsule(a, a + np.array([0, -7.5 * drop, 1.2]), 4.4, 4.7, 10, .28)
    if low in ('gown', 'longskirt'):
        for ss in slot.leg.values(): g.primitive(ss[1], .24, part=11)
    return g
def panel(s, slot):
    if not slot.seated: return GO0['panel'](s, slot)
    top = s['top']; g = GO.FastRaster(slot.yaw); w = slot.waist; wy = w['p'][1]
    if top in COATS: b, r = COATS[top]; g.frustum((w['p'][0], w['p'][2]), wy + 3.5, wy - 3.6, 8.1, 8.9, .9, 30, 0, openfront=top != 'rain')
    if top in ('vest', 'apronblouse', 'chef', 'artist'):
        for ss in slot.leg.values(): g.capsule(ss[0]['a'], lerp(ss[0]['a'], ss[0]['b'], .7), 4.7, 4.3, 31, .4)
    return g
GO0 = {'lower': GO.lowergeo, 'panel': GO.panelgeo}; GO.lowergeo = lower; GO.panelgeo = panel
def underwear(slot):
    g = G.Raster(slot.yaw); c, w = slot.chest, slot.waist; b = slot.body
    g.primitive(c, .18, lambda x, y, z: y < c['p'][1] + 4.8 + np.abs(x) * .2); g.primitive(w, .23)
    for pid, ss in slot.leg.items(): g.capsule(ss[0]['a'], lerp(ss[0]['a'], ss[0]['b'], .43), ss[0]['r'][0] + .3, ss[0]['r'][1] + .25, pid, .08)
    return G.shade(g, G.clip_garment(g, b))
def base(slot):
    b = slot.body; r = G.shade(b)
    for near in G.neighbors(b.part == 1): r[(r > 2) & (b.part != 1) & near] = 3
    if not slot.headonly: u = underwear(slot); m = (u > 0) & ~np.isin(b.part, (4, 5)); r[m] = u[m] + 6
    r[np.isin(b.part, (4, 5)) & (r > 0)] += ARM
    face = np.zeros((64, 64), np.uint8); di = D8.index(slot.d); hx, hy, _ = b.project(slot.head['p']); cx, cy = int(hx), int(hy); ch = slot.pose['chin']; e = slot.pose.get('eyes', 0)
    def dot(x, y, v):
        if 0 <= x < 64 and 0 <= y < 64 and b.part[y, x] == 1: face[y, x] = v
    for dx, dy, v in {1: [(4, 5, 3), (3, 7, 2), (4, 7, 3)], 7: [(-4, 5, 3), (-4, 7, 2), (-3, 7, 3)]}.get(di, []): dot(cx + dx, cy + dy + min(ch, 1), v)
    if e == 1 and di in (1, 7): [dot(cx + (3 if di == 1 else -3) + k, cy + 7 + min(ch, 1), 2) for k in (0, 1, -1)]
    for dx, dy in {1: [(-1, 4), (5, 2)], 7: [(-5, 2), (1, 4)]}.get(di, []):
        x, y = cx + dx, cy + dy + ch
        if e == 0:
            for sx, sy, v in [(-1, -1, 7), (0, -1, 7), (-1, 0, 8), (0, 0, 9), (-1, 1, 7), (0, 1, 7), (-1, -2, 10), (0, -2, 10)]: dot(x + sx, y + sy, v)
        elif e == 1: [dot(x + a, y + c, 10) for a, c in ((-1, 1), (0, 0), (1, 1))]
        else: [dot(x + a, y + c, 10) for a, c in ((-1, 0), (0, 1), (1, 0) if dx < 0 else (1, 1), (-1 if dx > 0 else 0, -2), (0 if dx > 0 else 1, -1))]
    return r, face
def held(slot, pal):
    ps = slot.pose.get('props')
    front = np.zeros((80, 80), np.uint8); back = front.copy()
    if not ps: return front, back
    g = PRaster(slot.yaw)
    for q in ps:
        i = pal.setdefault(q[-1], len(pal)) + 1
        if q[0] == 'box': g.box(np.array(q[1], float), np.array(q[2], float), q[3], i)
        elif q[0] == 'ell': g.ell(np.array(q[1], float), q[2], i, .1)
        else: g.capsule(np.array(q[1], float), np.array(q[2], float), q[3], q[4], i, .1)
    v = g.part > 0; rr = g.role.copy(); edge = v & ~np.logical_and.reduce(G.neighbors(v)); rr[edge] = 1; out = np.where(v, (g.part - 1) * 6 + rr, 0).astype(np.uint8); f = g.z > slot.body_depth + .3
    front[f] = out[f]; back[~f] = out[~f]; return front, back
def outfit(s, slot):
    z = np.zeros((64, 64), np.uint8)
    if slot.headonly: return z, z
    roles, _ = GO.render(s, slot); f = z.copy()
    for n in GO.LAYERS[1:]:
        r = roles[n]; m = r > 0; f[m] = r[m] + (ARM if n in ('FarSleeve', 'NearSleeve') else 0)
    return f, roles['Outfit_Back']
def hair(s, slot):
    r, _ = GH.render(s, HS(slot)); b = np.maximum(r['Hair_Back'], r['Hair_Tie_Back']); return np.maximum.reduce([r[n] for n in ('Hair_Main', 'Hair_Front', 'Hair_FrontStrands', 'Hair_Tie')]), b
PAL = {}  # held-item colours, fixed order so every worker agrees
def job(a):
    pose, d = a; out = {}
    for f in range(8):
        s = Slot(pose, d, f); r, face = base(s); out['body', f] = (r, face); out['held', f] = held(s, PAL)
        for h in HAIR: out['h' + h['id'], f] = hair(h, s)
        for o in FITS.values(): out['o' + o['id'], f] = outfit(o, s)
    return pose, d, out
def colours():
    for n, (fn, _, _) in POSES.items():
        for f in range(8):
            for q in fn(f).get('props', []): PAL.setdefault(q[-1], len(PAL))
def hexs(l): return np.array([[0, 0, 0, 0]] + [[*bytes.fromhex(h), 255] for h in l], np.uint8)
def show(slot, o='M02', h='F08', skin='Peach'):
    im = Image.new('RGBA', (80, 80)); lay = lambda ar, pal, off=8: im.alpha_composite(Image.fromarray(hexs(pal)[ar & 63], 'RGBA'), (off, off)); r, face = base(slot); of, ob = outfit(FITS[o], slot); hd = next(x for x in HAIR if x['id'] == h); hf, hb = hair(hd, slot); pf, pb = held(slot, PAL); pp = sum([GO.ramp(c) for c in PAL], []); op = GO.palette(FITS[o]['colors']); hp = GH.PALETTES['Dark Brown'] + GH.FIXED
    lay(hb, hp, 0); lay(pb.astype(np.uint8), pp, 0) if False else im.alpha_composite(Image.fromarray(hexs(pp)[pb], 'RGBA')); lay(ob, op); lay(r, G.SKIN[skin] + G.PAL['underwear']); lay(face, G.SKIN[skin] + G.EYES['Hazel'] + ['674337']); lay(of, op); lay(hf, hp, 0); im.alpha_composite(Image.fromarray(hexs(pp)[pf], 'RGBA')); return im
def pilot(names, d='SE', o='M02', h='F08', path='/tmp/v/poses.png'):
    im = Image.new('RGB', (8 * 160 + 90, len(names) * 160), (225, 216, 198)); dr = ImageDraw.Draw(im)
    for i, n in enumerate(names):
        dr.text((4, i * 160 + 70), n, fill=(40, 30, 40))
        for f in range(8): q = show(Slot(n, d, f), o, h).resize((160, 160), 0); im.paste(q, (90 + f * 160, i * 160), q)
    im.save(path)
def main(pack):
    colours(); OUT.mkdir(parents=True, exist_ok=True); todo = [(p, d) for g in GROUPS.values() for p in g for d in DIRS]; sheets = {}
    row = {(g, p, d): (GROUPS[g].index(p) * 4 + DIRS.index(d)) for g in GROUPS for p in GROUPS[g] for d in DIRS}; grp = {p: g for g, l in GROUPS.items() for p in l}
    with Pool(os.cpu_count()) as pool:
        for n, (pose, d, out) in enumerate(pool.imap_unordered(job, todo)):
            g = grp[pose]; y = row[g, pose, d]
            for (k, f), (a, b) in out.items():
                c = a.shape[0]; sh = sheets.setdefault((k, g), np.zeros((len(GROUPS[g]) * 4 * c, 16 * c), np.uint8)); sh[y * c:y * c + c, f * c:f * c + c] = a; sh[y * c:y * c + c, (f + 8) * c:(f + 9) * c] = b
            if n % 20 == 0: print(n, '/', len(todo), flush=True)
    # The master's own Idle, Walk and Run, repacked without changing a pixel.
    A = Path(pack) / 'assets/avatar'; man = json.loads((A / 'metadata/avatar_manifest.json').read_text()); cat = json.loads((A / 'hair/metadata/hair_catalogue.json').read_text())['styles']; fits = json.loads((A / 'outfits/metadata/outfit_catalogue.json').read_text())['outfits']; rd = lambda p: np.array(Image.open(A / p).convert('RGBA')); idx = lambda p: rd(p)[:, :, 0]
    MOD = ['Idle', 'Walk', 'Run']
    def put(k, i, a, b): c = a.shape[0] // 8; sh = sheets.setdefault((k, 'move'), np.zeros((24 * c, 16 * c), np.uint8)); sh[i * 8 * c:(i + 1) * 8 * c, :8 * c] = a; sh[i * 8 * c:(i + 1) * 8 * c, 8 * c:] = b
    for i, m in enumerate(MOD):
        L = lambda n: man['layers'][n][m]; r = idx(L('SkinMask')).copy(); u = rd(L('Underwear')); ur = np.zeros_like(r); pal = [tuple(bytes.fromhex(h)) for h in G.PAL['underwear']]
        for j, c in enumerate(pal): ur[(u[:, :, 3] > 0) & (u[:, :, :3] == c).all(-1)] = j + 7
        assert ((ur > 0) == (u[:, :, 3] > 0)).all(); r[ur > 0] = ur[ur > 0]
        f = idx(L('FaceMask_Detail')).copy(); e = idx(L('EyeMask_Round')); ey = rd(L('Eye_Round')); f[(ey[:, :, 3] > 0)] = 10; f[e > 0] = e[e > 0] + 6; put('body', i, r, f)
        for h in cat:
            q = {n: idx(v['index']) for n, v in h['layers'][m].items()}; z = np.zeros((640, 640), np.uint8); put('h' + h['id'], i, np.maximum.reduce([q.get(n, z) for n in ('Hair_Main', 'Hair_Front', 'Hair_FrontStrands', 'Hair_Tie')]), np.maximum(q.get('Hair_Back', z), q.get('Hair_Tie_Back', z)))
        for o in fits:
            q = {n: idx(v['index']) for n, v in o['layers'][m].items()}; z = np.zeros((512, 512), np.uint8); a = z.copy()
            for n in GO.LAYERS[1:]:
                if n in q: w = q[n] > 0; a[w] = q[n][w]
            put('o' + o['id'], i, a, q.get('Outfit_Back', z))
    for f in OUT.glob('*_*.png'):
        if not f.name.startswith(('portrait', 'glass')): f.unlink()
    for (k, g), a in sheets.items(): Image.fromarray(a, 'L').save(OUT / f'{k}_{g}.png', compress_level=9)
    op = json.loads((A / 'outfits/palettes/outfit_palettes.json').read_text()); hp = json.loads((A / 'hair/palettes/hair_palettes.json').read_text()); leg = json.loads((A / 'palettes/hair_palettes.json').read_text())
    meta = {'groups': {'move': MOD, **GROUPS}, 'dirs': DIRS, 'fps': {'Idle': 6, 'Walk': 9, 'Run': 12, **{n: v[1] for n, v in POSES.items()}}, 'held': sum([GO.ramp(c) for c in PAL], []), 'skin': G.SKIN, 'underwear': G.PAL['underwear'], 'eyes': G.EYES, 'lash': '674337', 'hairColors': {**leg['presets'], **hp['presets']}, 'tie': hp['fixedTieRoles'],
        'hair': [{'id': h['id'], 'name': h['name']} for h in cat], 'channels': op['channels'], 'fixed': op['fixedRoles'], 'outfits': [{'id': o['id'], 'name': o['name'], 'cat': o['category'], 'style': o['style'], 'season': o['season'], 'job': o['occupation'], 'channels': o['recolourableChannels'], 'schemes': o['schemes']} for o in fits]}
    (HERE.parents[1] / 'src/data/avatar.json').write_text(json.dumps(meta, separators=(',', ':'))); print('files', len(sheets), 'bytes', sum(f.stat().st_size for f in OUT.glob('*.png')))
EYE = {0: [(-4, 4), (3, 4)], 1: [(-1, 4), (5, 2)], 2: [(6, 2)], 6: [(-6, 2)], 7: [(-5, 2), (1, 4)]}
def glasses():
    """Thin frames around the eyes, kept inside the face so hair still covers them. An extension: the pack has no eyewear."""
    def draw(o, b, head, di, ch, y0, x0):
        cx, cy = int(head[0]), int(head[1]); pts = []
        for dx, dy in EYE.get(di, []):
            x, y = cx + dx, cy + dy + ch; pts.append((x, y))
            for a in range(-3, 3):
                for c in range(-3, 3):
                    if a in (-3, 2) or c in (-3, 2):
                        if (a in (-3, 2)) and (c in (-3, 2)): continue
                        if 0 <= y + c < 64 and 0 <= x + a < 64 and b[y + c, x + a] == 1: o[y0 + y + c, x0 + x + a] = 11
    for g, l in GROUPS.items():
        o = np.zeros((len(l) * 4 * 64, 1024), np.uint8)
        for i, p in enumerate(l):
            for j, d in enumerate(DIRS):
                for f in range(8): s = Slot(p, d, f); draw(o, s.body.part, s.body.project(s.head['p']), D8.index(d), s.pose['chin'], (i * 4 + j) * 64, f * 64)
        Image.fromarray(o, 'L').save(OUT / f'glass_{g}.png')
    P = json.loads((HERE / 'source/poses.json').read_text()); o = np.zeros((24 * 64, 1024), np.uint8)
    for i, m in enumerate(['Idle', 'Walk', 'Run']):
        for di, d in enumerate(D8):
            for f in range(8):
                r = G.Raster(math.radians(di * 45)); ps = P[m][d][f]; [r.primitive(p) for p in ps]; h = next(p for p in ps if p['pid'] == 1); draw(o, r.part, r.project(h['p']), di, 0, (i * 8 + di) * 64, f * 64)
    Image.fromarray(o, 'L').save(OUT / 'glass_move.png')
if __name__ == '__main__' and '--glasses' in sys.argv: glasses()
elif __name__ == '__main__':
    if '--pilot' in sys.argv: colours(); L = list(POSES); pilot(L[:13], path='/tmp/v/p1.png'); pilot(L[13:26], path='/tmp/v/p2.png'); pilot(L[26:], path='/tmp/v/p3.png')
    else: main(sys.argv[sys.argv.index('--pack') + 1])
