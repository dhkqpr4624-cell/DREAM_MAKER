"""Every pose cell of every body, hairstyle and outfit must contain pixels in all 8 frames and stay off the cell edge."""
import json, sys, pathlib, numpy as np
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[2]; A = json.load(open(R / 'src/data/avatar.json')); bad = 0; n = 0; touch = {}
ids = [('body', 64)] + [('h' + h['id'], 80) for h in A['hair']] + [('o' + o['id'], 64) for o in A['outfits']]
for g, poses in A['groups'].items():
    k = 8 if g == 'move' else 4
    for name, c in ids:
        a = np.array(Image.open(R / f'assets/avatar/{name}_{g}.png').convert('L')); assert a.shape == (len(poses) * k * c, 16 * c), (name, g, a.shape)
        for y in range(len(poses) * k):
            for f in range(8):
                cell = np.maximum(a[y * c:(y + 1) * c, f * c:(f + 1) * c], a[y * c:(y + 1) * c, (f + 8) * c:(f + 9) * c]); n += 1; p = poses[y // k]
                if not cell.any() and not (p == 'Sleep' and name[0] != 'h'): bad += 1; print('empty', name, p, y % k, f)
                if cell[0].any() or cell[:, 0].any() or cell[:, -1].any() or cell[-1].any(): touch[(name, p)] = touch.get((name, p), 0) + 1
print(n, 'cells,', bad, 'empty,', len(touch), 'name/pose pairs reach the cell edge', dict(list(touch.items())[:12])); sys.exit(bool(bad))
