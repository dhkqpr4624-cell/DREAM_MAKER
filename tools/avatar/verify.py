"""Compares the packed sheets with the supplied pack's own layers, pixel for pixel. Portrait hair was redrawn in 1.1 (portrait_hair.py), so portraits are compared without it and the hair sheet is checked on its own. python3 tools/avatar/verify.py <avatar-studio folder>"""
import json, sys, random
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]; S = Path(sys.argv[1]); A = S / 'assets/avatar'; Q = ROOT / 'assets/avatar'; random.seed(5)
rd = lambda p: np.array(Image.open(p).convert('RGBA')); C = {}
def get(p):
    if p not in C: C[p] = rd(p)
    return C[p]
J = lambda p: json.loads((A / p).read_text()); man = J('metadata/avatar_manifest.json'); H = J('hair/metadata/hair_catalogue.json')['styles']; O = J('outfits/metadata/outfit_catalogue.json')['outfits']; M = json.loads((ROOT / 'src/data/avatar.json').read_text())
hexs = lambda l: np.array([[0] * 4] + [[*bytes.fromhex(h), 255] for h in l], np.uint8)
def over(d, s): m = s[..., 3] > 0; d[m] = s[m]
def ref(h, o, m, di, f):
    im = np.zeros((80, 80, 4), np.uint8); c64 = lambda p: get(p)[di * 64:di * 64 + 64, f * 64:f * 64 + 64]; c80 = lambda p: get(p)[di * 80:di * 80 + 80, f * 80:f * 80 + 80]; B = im[8:72, 8:72]; hl, ol = h['layers'][m], o['layers'][m]
    for n in ('Hair_Back', 'Hair_Tie_Back'):
        if n in hl: over(im, c80(A / hl[n]['rgba']))
    if 'Outfit_Back' in ol: over(B, c64(A / ol['Outfit_Back']['rgba']))
    b = c64(A / man['layers']['BaseBody'][m]).copy(); b[c64(A / ol['BodyVisibility']['index'])[..., 3] > 0] = 0; over(B, b)
    for n in ('Face_Detail', 'Eye_Round', 'Underwear'): over(B, c64(A / man['layers'][n][m]))
    for n in ('LowerBody', 'Skirt_Front', 'Torso', 'FarSleeve', 'NearSleeve', 'Coat_Front', 'Apron', 'Outfit_Shoes'):
        if n in ol: over(B, c64(A / ol[n]['rgba']))
    for n in ('Hair_Main', 'Hair_Front', 'Hair_FrontStrands', 'Hair_Tie'):
        if n in hl: over(im, c80(A / hl[n]['rgba']))
    return im
sys.path.insert(0, str(ROOT / 'tools/avatar/rig')); import generate_outfits as GO
bp = hexs(M['skin']['Peach'] + M['underwear']); fp = hexs(M['skin']['Peach'] + M['eyes']['Hazel'] + [M['lash']]); hp = hexs(M['hairColors']['Medium Brown'] + M['tie']); gray = {}
def g(n):
    if n not in gray: gray[n] = np.array(Image.open(Q / f'{n}.png'))
    return gray[n]
def mine(h, o, mi, di, f):
    im = np.zeros((80, 80, 4), np.uint8); r = mi * 8 + di; c = lambda n, s, k: g(n)[r * s:r * s + s, k * s:k * s + s]; B = im[8:72, 8:72]; op = hexs(GO.palette(next(x for x in M['outfits'] if x['id'] == o['id'])['schemes']['Default'])); hn, on = f"h{h['id']}_move", f"o{o['id']}_move"
    over(im, hp[c(hn, 80, f + 8)]); over(B, op[c(on, 64, f + 8)]); over(B, bp[c('body_move', 64, f)]); over(B, fp[c('body_move', 64, f + 8)]); over(B, op[c(on, 64, f)]); over(im, hp[c(hn, 80, f)]); return im
bad = n = 0; modes = ['Idle', 'Walk', 'Run']
for h in H:
    for o in O:
        for k in range(3): mi, di, f = k, random.randrange(8), random.randrange(8); n += 1; bad += not np.array_equal(ref(h, o, modes[mi], di, f), mine(h, o, mi, di, f))
print('walking avatar: compared', n, 'different', bad)
# portraits
P = S / 'assets/portraits'; cat = json.loads((P / 'metadata/portrait_catalogue.json').read_text()); PM = json.loads((ROOT / 'src/data/portrait.json').read_text()); bad = n = 0; pp = hexs(M['skin']['Peach'] + M['hairColors']['Medium Brown'][:3] + M['eyes']['Hazel'] + PM['fixed']); sys.path.insert(0, str(S / 'source')); src = json.loads((P / 'palettes/outfit_palettes.json').read_text()) if (P / 'palettes/outfit_palettes.json').exists() else None
for si, s in enumerate(['Male', 'Female']):
    for hi, h in enumerate(list(cat['hair'].values())[:1]):
        for oi, o in enumerate(cat['outfits'].values()):
            v = o['variants'][s]; r = np.zeros((128, 128, 4), np.uint8); b = get(P / f'base/{s}_Base.png').copy(); sk = get(P / f'base/masks/{s}_Base_SkinRoles.png'); w = sk[..., 3] > 0; b[w] = pp[sk[..., 0][w]]; ff = get(P / f'base/{s}_FaceFeatures.png').copy()
            for nm, ad in (('FaceFeatures_SkinRoles', 0), ('EyebrowRoles', 6), ('IrisRoles', 9)): q = get(P / f'base/masks/{s}_{nm}.png'); w = q[..., 3] > 0; ff[w] = pp[q[..., 0][w] + ad]
            for q in (v['masks']['bodyVisibility'],): b[get(P / q)[..., 3] > 0] = 0
            for nm in cat['order']:
                a = b if nm == 'Base' else ff if nm == 'FaceFeatures' else None
                if nm in v['layers']: a = hexs(GO.palette(next(x for x in M['outfits'] if x['id'] == o['id'])['schemes']['Default']))[get(P / v['layers'][nm]['roles'])[..., 0]]
                if a is not None: over(r, a)
            cell = lambda n, i, c: g(n)[i // c * 128:i // c * 128 + 128, i % c * 128:i % c * 128 + 128]; op = hexs(GO.palette(next(x for x in M['outfits'] if x['id'] == o['id'])['schemes']['Default'])); m = np.zeros_like(r); z = lambda a: np.where(a == 64, 0, a); hf, hb, of, ob = cell('portrait_hair', hi * 2, 8), cell('portrait_hair', hi * 2 + 1, 8), cell('portrait_fit_' + s, oi * 2, 8), cell('portrait_fit_' + s, oi * 2 + 1, 8)
            over(m, op[ob]); bb = pp[cell('portrait_face', si, 5)].copy(); bb[of > 0] = 0; over(m, bb); over(m, pp[cell('portrait_face', 3 + si * 10, 5)]); over(m, op[z(of)]); n += 1; bad += not np.array_equal(r, m)
print('portrait base, face and outfit: compared', n, 'different', bad)
q = g('portrait_hair'); ids = PM['hair']; bad = []
for i, h in enumerate(ids):
    f, b = (q[c // 8 * 128:c // 8 * 128 + 128, c % 8 * 128:c % 8 * 128 + 128] for c in (i * 2, i * 2 + 1)); a = (f > 0) & (f < 64)
    if not set(np.unique(f)) <= {*range(11), 64} or not set(np.unique(b)) <= set(range(11)): bad.append(h + ' roles')
    if a[100:, 58:70].any() or a[70:96, 52:76].any(): bad.append(h + ' over the mouth or neck')
    if not a[:40].any() or len(set(np.unique(f[a]))) < 5: bad.append(h + ' shading')
print('portrait hair:', len(ids), 'styles, 24 expected; problems', bad or 'none')
