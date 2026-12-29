"""Packs the supplied 128 x 128 portrait layers into role maps, and adds expressions and glasses as an extension.
  python3 tools/avatar/pack_portraits.py <avatar-studio folder>
Base and face: 1-6 skin, 7-9 brow (hair ramp), 10-12 iris, 13+ fixed colours listed in portrait.json.
Hair: 1-6 hair, 7-10 tie. Outfit: the wardrobe's own roles. 64 = body hidden here, nothing drawn."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent)); import portrait_hair
ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / 'assets/avatar'; SRC = Path(sys.argv[1]) / 'assets/portraits'
rd = lambda p: np.array(Image.open(SRC / p).convert('RGBA')); fixed = []
cat = json.loads((SRC / 'metadata/portrait_catalogue.json').read_text()); SEX = ['Male', 'Female']; EXPR = ['normal', 'happy', 'laugh', 'sad', 'worry', 'angry', 'surprise', 'think', 'shy', 'tired']
def fix(c):
    h = '%02x%02x%02x' % tuple(int(v) for v in c[:3])
    if h not in fixed: fixed.append(h)
    return 13 + fixed.index(h)
def roles(img, layers):
    a = rd(img); o = np.zeros((128, 128), np.uint8)
    for y, x in np.argwhere(a[..., 3] > 0): o[y, x] = fix(a[y, x])
    for p, add in layers: m = rd(p); w = m[..., 3] > 0; o[w] = m[..., 0][w] + add
    return o
def move(dst, src, box, dx=0, dy=0, shear=0):
    """Redraws part of the face shifted; `shear` raises (+) or lowers (-) the end nearest the nose."""
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        for x in range(x0, x1):
            v = src[y, x]
            if v: n = (x - x0) / (x1 - x0 - 1); n = n if x0 < 60 else 1 - n; q = round(y + dy - shear * (n - .35)); dst[q, x + dx] = v
def face(sex, e):
    f = roles(f'base/{sex}_FaceFeatures.png', [(f'base/masks/{sex}_FaceFeatures_SkinRoles.png', 0), (f'base/masks/{sex}_EyebrowRoles.png', 6), (f'base/masks/{sex}_IrisRoles.png', 9)])
    if e == 'normal': return f
    o = np.zeros_like(f); fem = sex == 'Female'; split = 54 if fem else 55; my = 78 if fem else 77; L, R = (37, 60), (68, 92); ink = fix((60, 24, 28)); white = fix((250, 246, 244)); tongue = fix((214, 104, 100)); blush = fix((240, 150, 132)); drop = fix((150, 208, 236)); lash = fix((52, 22, 26))
    dy, sh = {'happy': (-1, 0), 'laugh': (-1, 1), 'sad': (0, 3), 'worry': (0, 3), 'angry': (1, -3), 'surprise': (-3, 0), 'think': (0, 0), 'shy': (0, 2), 'tired': (1, 1)}[e]
    for i, (a, b) in enumerate((L, R)): move(o, f, (a, 45, b, split), 0, dy - (3 if e == 'think' and i else 0), sh)
    o[66:75, 56:72] = f[66:75, 56:72]; eye = f.copy(); eye[:split] = 0; eye[67:] = 0
    cx = [int(round(np.argwhere(eye[:, a:b] > 0)[:, 1].mean())) + a for a, b in (L, R)]; ys = np.argwhere(eye > 0)[:, 0]; top, bot = ys.min(), ys.max()
    if e in ('laugh',) :
        for c in cx:
            for k in range(-9, 10): y = 60 + round(k * k / 15); o[y, c + k] = lash; o[y + 1, c + k] = lash if abs(k) > 3 else ink; 
    else:
        w = eye > 0; o[w] = eye[w]
        if e == 'think':  # eyes look up and aside
            for c in cx: b = eye[:, c - 7:c + 8].copy()
        if e in ('tired', 'sad', 'shy'):
            n = {'tired': 4, 'sad': 2, 'shy': 2}[e]
            for a, b in (L, R):
                for x in range(a, b):
                    col = [y for y in range(top, bot + 1) if eye[y, x]]
                    if len(col) < 3: continue
                    for k in range(n): o[col[0] + k, x] = 4 if k else 3
                    for k in range(2): o[col[0] + n + k, x] = lash
        if e == 'surprise':
            for a, b in (L, R):
                for x in range(a, b):
                    if eye[top + 2, x]: o[top - 1, x] = lash
    m = lambda pts, v: [o.__setitem__((my + y, 64 + x), v) for x, y in pts]; span = lambda y, a, b, v: m([(x, y) for x in range(a, b + 1)], v)
    if e == 'happy': span(0, -8, -8, 1); span(1, -7, -6, 1); span(2, -5, 5, ink); span(1, 6, 7, 1); span(0, 8, 8, 1); span(3, -4, 4, tongue); span(4, -2, 2, 3); span(1, -5, 5, white)
    elif e == 'laugh': span(-1, -8, 8, ink); [m([(-8 + y // 2, y), (8 - y // 2, y)], ink) for y in range(6)]; [span(y, -7 + y // 2, 7 - y // 2, ink if y == 5 else white if y == 0 else tongue if y > 2 else ink) for y in range(0, 6)]
    elif e == 'sad': span(2, -5, -5, 1); span(1, -4, -3, 2); span(0, -2, 2, 2); span(1, 3, 4, 2); span(2, 5, 5, 1)
    elif e == 'worry': m([(-6, 1), (-5, 0), (-4, 0), (-3, 1), (-2, 1), (-1, 0), (0, 0), (1, 1), (2, 1), (3, 0), (4, 0), (5, 1)], 1); [o.__setitem__((49 + y, 92 + x), drop) for y, w in enumerate((1, 1, 2, 3, 3, 2)) for x in range(-(w // 2), w - w // 2)]
    elif e == 'angry': span(2, -6, -6, 1); span(1, -5, 5, 1); span(2, 6, 6, 1)
    elif e == 'surprise': span(-1, -2, 2, ink); [span(y, -3, 3, tongue if y > 2 else ink) for y in range(0, 4)]; span(4, -2, 2, ink)
    elif e == 'think': span(1, -3, 5, 1); span(0, 6, 6, 1)
    elif e == 'shy': m([(-5, 0), (-4, 1), (-3, 1), (-2, 0), (-1, 0), (0, 1), (1, 1), (2, 0), (3, 0), (4, 1), (5, 0)], 2)
    elif e == 'tired': span(1, -5, 5, 2); span(2, -2, 2, 3)
    if e in ('happy', 'laugh', 'shy'):
        for c in (43, 85):
            for y in range(3): [o.__setitem__((69 + y, c + x), blush) for x in range(-4 + (y == 0) + (y == 2), 5 - (y == 0) - (y == 2)) if (x + y) % 2 == 0 or e == 'shy']
    return o
def flat(layers, order, dirp='roles'):
    o = np.zeros((128, 128), np.uint8)
    for n in order:
        if n in layers: m = rd(layers[n][dirp]); w = m[..., 3] > 0; o[w] = m[..., 0][w]
    return o
def sheet(cells, cols): h = -(-len(cells) // cols); s = np.zeros((h * 128, cols * 128), np.uint8); [s.__setitem__((slice(i // cols * 128, i // cols * 128 + 128), slice(i % cols * 128, i % cols * 128 + 128)), c) for i, c in enumerate(cells)]; return s
def main():
    B = [roles(f'base/{s}_Base.png', [(f'base/masks/{s}_Base_SkinRoles.png', 0)]) for s in SEX]; F = [face(s, e) for s in SEX for e in EXPR]; g = np.zeros((128, 128), np.uint8); c1, c2 = fix((58, 48, 72)), fix((226, 240, 246))
    for cx in (50, 78):
        for x in range(-12, 13):
            for y in range(-8, 9):
                r = max(abs(x) - 12, abs(y) - 8, (abs(x) + abs(y)) - 17)
                if r == 0: g[61 + y, cx + x] = c1
        for k in range(4): g[56 + k, cx - 7 + 3 - k] = c2
    g[60, 63:66] = c1; g[59, 34:38] = c1; g[59, 91:95] = c1
    H = []
    skull = np.zeros((128, 128), bool)
    for s in SEX: skull |= rd(f'base/{s}_Base.png')[..., 3] > 0
    for n, h in cat['hair'].items():
        if n in portrait_hair.KEEP: a = flat(h['layers'], ['Hair_Scalp', 'Hair_Front', 'Hair_Details']); hide = rd(h['masks']['scalpOcclusion'])[..., 3] > 0; a = portrait_hair.buzz(a); back = flat(h['layers'], ['Hair_Back', 'Hair_Details_Back'])
        else:  # redrawn; the mask hides skull that would show above or beside the new silhouette
            a, back = portrait_hair.style(n); a = a.copy(); ys, xs = np.indices(a.shape); first = np.where((a > 0).any(0), (a > 0).argmax(0), 128); hide = skull & (ys < first[None]) & (ys < 40)
        a[(a == 0) & hide] = 64; H += [a, back]
    Image.fromarray(sheet(B + [g] + F, 5), 'L').save(OUT / 'portrait_face.png'); Image.fromarray(sheet(H, 8), 'L').save(OUT / 'portrait_hair.png')
    for s in SEX:
        O = []
        for o in cat['outfits'].values():
            v = o['variants'][s]; a = flat(v['layers'], ['Outfit_Torso', 'Outfit_Front', 'Outfit_Collar', 'Outfit_Details']); hide = rd(v['masks']['bodyVisibility'])[..., 3] > 0; a[(a == 0) & hide] = 64; O += [a, flat(v['layers'], ['Outfit_Back'])]
        Image.fromarray(sheet(O, 8), 'L').save(OUT / f'portrait_fit_{s}.png')
    (ROOT / 'src/data/portrait.json').write_text(json.dumps({'fixed': fixed, 'expr': EXPR, 'hair': list(cat['hair']), 'fits': list(cat['outfits'])}, separators=(',', ':')))
main()
