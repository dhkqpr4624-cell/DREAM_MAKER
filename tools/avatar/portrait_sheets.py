"""Comparison sheets for the portraits, composed from the packed atlases exactly as src/art/avatar.ts does. python3 tools/avatar/portrait_sheets.py [git ref of the old atlas]"""
import io, json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
R = Path(__file__).resolve().parents[2]; OUT = R / 'production/qa/portraits'; OUT.mkdir(parents=True, exist_ok=True); REF = sys.argv[1] if len(sys.argv) > 1 else '1184f47'
AV, P = (json.loads((R / f'src/data/{n}.json').read_text()) for n in ('avatar', 'portrait')); H = P['hair']; BG = (214, 228, 222)
b = io.BytesIO(); t = TTFont(R / 'assets/fonts/GowunDodum-Regular.woff2'); t.flavor = None; t.save(b); font = lambda s: ImageFont.truetype(io.BytesIO(b.getvalue()), s)
hx = lambda h: [int(h.replace('#', '')[i:i + 2], 16) for i in (0, 2, 4)]
mix = lambda a, c, k: [max(0, min(255, round(x * (1 - k) + y * k))) for x, y in zip(a, c)]
fabric = lambda h: [mix([34, 29, 40], hx(h), k) for k in (.28, .54, .78, 1)] + [mix(hx(h), [247, 231, 203], k) for k in (.26, .49)]
def ramp(h): r = hx(h); k = [27, 24, 35]; w = [255, 240, 207]; return [mix(k, r, .37), mix(k, r, .63), mix(k, r, .83), r, mix(r, w, .27), mix(r, w, .51)]
new = lambda n: np.array(Image.open(R / f'assets/avatar/{n}.png').convert('L'))
old = lambda n: np.array(Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{REF}:assets/avatar/{n}.png'], cwd=R, capture_output=True, check=True).stdout)).convert('L'))
face, fit, hairN, hairO = new('portrait_face'), {s: new('portrait_fit_' + s) for s in ('Male', 'Female')}, new('portrait_hair'), old('portrait_hair')
cell = lambda q, c, n: q[c // n * 128:c // n * 128 + 128, c % n * 128:c % n * 128 + 128]
def bust(sex='Female', skin='Peach', hair='F08', hc='Chestnut Brown', f='F02', ex='normal', gl=False, atlas=None):
    q = hairN if atlas is None else atlas; h = ramp(hc) if hc[0] == '#' else [hx(x) for x in AV['hairColors'][hc]]; sc = next(o for o in AV['outfits'] if o['id'] == f)['schemes']['Default']
    TH = h + [hx(x) for x in AV['tie']]; TP = [hx(x) for x in AV['skin'][skin]] + h[:3] + [hx(x) for x in ('4a2a1c', '8a5530', 'd8a060')] + [hx(x) for x in P['fixed']]; TF = sum((fabric(sc[c]) for c in AV['channels']), []) + [hx(x) for x in AV['fixed']]
    o = np.zeros((128, 128, 3), np.uint8); o[:] = BG
    def put(c, T, m=None): w = ((c > 0) & (c != 64)) if m is None else m; o[w] = np.array([[0, 0, 0]] + T, np.uint8)[c[w]]
    i = int(sex == 'Female'); a = H.index(hair) * 2; z = P['fits'].index(f) * 2; hf, hb, of, ob, base = cell(q, a, 8), cell(q, a + 1, 8), cell(fit[sex], z, 8), cell(fit[sex], z + 1, 8), cell(face, i, 5)
    put(hb, TH); put(ob, TF); put(base, TP, (base > 0) & (of == 0) & (hf != 64)); put(cell(face, 3 + i * 10 + P['expr'].index(ex), 5), TP)
    if gl: put(cell(face, 2, 5), TP)
    put(of, TF); put(hf, TH); return o
def sheet(name, title, cells, cols, k):
    """cells: (label, picture)"""
    w, h = 128 * k + 12, 128 * k + 34; rows = -(-len(cells) // cols); im = Image.new('RGB', (cols * w + 12, rows * h + 64), (251, 245, 230)); d = ImageDraw.Draw(im); d.text((14, 12), title, (63, 45, 40), font(30))
    for i, (l, c) in enumerate(cells): x, y = 12 + i % cols * w, 60 + i // cols * h; im.paste(Image.fromarray(c).resize((128 * k, 128 * k), 0), (x, y)); d.text((x + 2, y + 128 * k), l, (90, 61, 43), font(20))
    im.save(OUT / f'{name}.png'); print(name, im.size)
S = lambda h: 'Male' if h[0] == 'M' else 'Female'; WAS = {'M07', 'M09', 'M10', 'F02', 'F03', 'F04', 'F05', 'F06', 'F08', 'F09', 'F10', 'F11', 'F12'}
sheet('1-F08-before-after', 'F08  before / after (in-game size, 5x)', [('before', bust(atlas=hairO)), ('after', bust()), ('before, male face', bust('Male', atlas=hairO)), ('after, male face', bust('Male'))], 4, 5)
sheet('2-strips-before-after', '13 styles that had strips stamped over the fringe', [x for h in H if h in WAS for x in ((f'{h} before', bust(S(h), hair=h, atlas=hairO)), (f'{h} after', bust(S(h), hair=h)))], 8, 2)
sheet('3-others-before-after', 'The other 11: same cuts, redrawn with the same shading (M01 only smoothed)', [x for h in H if h not in WAS for x in ((f'{h} before', bust(S(h), hair=h, atlas=hairO)), (f'{h} after', bust(S(h), hair=h)))], 8, 2)
sk = list(AV['skin']); sheet('4-both-faces', 'All 24 on both faces, eight skins', [(f'{h} {"FM"[s == "Male"]} {sk[(i * 2 + (s == "Male")) % 8]}', bust(s, sk[(i * 2 + (s == 'Male')) % 8], h)) for i, h in enumerate(H) for s in ('Female', 'Male')], 12, 1)
sheet('5-colours', 'Golden Blonde, Dark Brown, Jet Black, custom #3f8f86', [(f'{h}', bust(S(h), hair=h, hc=c)) for h in H for c in ('Golden Blonde', 'Dark Brown', 'Jet Black', '#3f8f86')], 16, 1)
sheet('6-collars', 'Low necks (F13 M01), shirt collar (M08), high collar (M14)', [(f'{h} {f}', bust(S(h), hair=h, f=f)) for h in H for f in ('F13', 'M01', 'M08', 'M14')], 16, 1)
sheet('7-glasses-expressions', 'Glasses and expressions', [(f'{h} {P["expr"][(i * 2 + j) % 10]}', bust(S(h), hair=h, ex=P['expr'][(i * 2 + j) % 10], gl=j == 0)) for i, h in enumerate(H) for j in (0, 1)], 12, 1)
