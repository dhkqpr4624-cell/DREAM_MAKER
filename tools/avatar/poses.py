"""Activity and reaction poses for the supplied studio_64 rig. Bone lengths, radii, projection and pivot are the master's;
only joint positions are new. +x is the character's left, +y up, +z the way they face. pid 4/6 right arm/leg, 5/7 left."""
import json, math
from pathlib import Path
import numpy as np
S, C, PI = math.sin, math.cos, math.pi
UA, FA, UL, LL = 7.46, 6.9, 9.5, 8.77
WALK = json.loads((Path(__file__).parent / 'walk_legs.json').read_text())
def ik(a, t, l1, l2, pole):
    a, t = np.array(a, float), np.array(t, float); d = t - a; n = np.linalg.norm(d); m = l1 + l2 - .05
    if n > m: t = a + d * m / n; d = t - a; n = m
    if n < abs(l1 - l2) + .05: n = abs(l1 - l2) + .05
    u = d / max(n, 1e-6); k = (l1 * l1 - l2 * l2 + n * n) / (2 * n); h = math.sqrt(max(0, l1 * l1 - k * k))
    p = np.array(pole, float); p = p - u * p.dot(u); p = p / (np.linalg.norm(p) + 1e-9)
    return a + u * k + p * h, t
def body(hip=20.8, x=0, z=0, lean=0, side=0, head=(0, 0, 0), R=None, L=None, fR=None, fL=None, chin=0, eR=(-.8, -.9, -.4), eL=(.8, -.9, -.4), breathe=0, twist=0):
    """Hands/feet are targets in world space. `lean` tips the upper body forward, `chin` lowers the face."""
    dy = hip - 20.8; w = np.array([x, 26.1 + dy, z]); cl, sl = C(lean), S(lean)
    def up(px, py, pz):
        q = np.array([px, py - 26.1, pz]); y = q[1] * cl - q[2] * sl; zz = q[1] * sl + q[2] * cl; xx = q[0] * C(side) + y * S(side); y = y * C(side) - q[0] * S(side)
        ct, st = C(twist), S(twist); xx, zz = xx * ct + zz * st, zz * ct - xx * st
        return w + [xx, y, zz]
    out = [dict(kind='ellipsoid', p=up(0, 33.8 + breathe, 0).tolist(), r=[7.45, 6.7, 6.15], pid=2, bias=0), dict(kind='ellipsoid', p=w.tolist(), r=[7.1, 4.4, 5.95], pid=3, bias=.06)]
    h = up(0, 50.18 + breathe, -.04) + np.array(head); out.append(dict(kind='ellipsoid', p=h.tolist(), r=[9.25, 8.95, 8.85], pid=1, bias=.45))
    for pid, sx, f in ((6, -1, fR), (7, 1, fL)):
        a = np.array([x + sx * 4.05, 20.8 + dy, z]); f = np.array(f if f is not None else (sx * 4.35, 3.1, sx * .9), float); k, t = ik(a, f, UL, LL, (sx * .12, .15, 1))
        out += [dict(kind='capsule', a=a.tolist(), b=k.tolist(), r=[3.9, 3.3], pid=pid, bias=0), dict(kind='capsule', a=k.tolist(), b=t.tolist(), r=[3.3, 2.7], pid=pid, bias=0), dict(kind='capsule', a=t.tolist(), b=(t + [0, -.35, 3.1]).tolist(), r=[3.05, 2.684], pid=pid, bias=0)]
    hands = {}
    for pid, sx, g, e in ((4, -1, R, eR), (5, 1, L, eL)):
        a = up(sx * 7.7, 36.4 + breathe, 0); g = np.array(g if g is not None else (x + sx * 8.6, 22.4 + dy, z + 2), float); k, t = ik(a, g, UA, FA, e); hands[pid] = t
        out += [dict(kind='capsule', a=a.tolist(), b=k.tolist(), r=[3.35, 2.75], pid=pid, bias=.18), dict(kind='capsule', a=k.tolist(), b=t.tolist(), r=[2.75, 2.9], pid=pid, bias=.22)]
    return dict(parts=out, hands=hands, chin=chin)
SEAT = 14.4; FEET = dict(fR=(-4.6, 3.1, 8.6), fL=(4.6, 3.1, 8.6)); DESK = 25.5
def sit(**k):
    q = dict(hip=SEAT, **FEET); q.update(k); b = body(**q); b['seated'] = True; return b
up = lambda f, a, b: max(0., min(1., (f - a) / (b - a)))
wave = lambda f, p=0: S(2 * PI * f / 8 + p)
# held things: ('box', centre, half sizes, (yaw, pitch, roll), colour) / ('ell', centre, radii, colour) / ('cap', a, b, r0, r1, colour)
WOOD, STEEL, PAPER, INK, RED, TEAL, GOLD, GREEN, CREAM = 'b07a48', '9aa6b4', 'f4ead2', '3c3f58', 'c8584c', '4a9a98', 'e0b050', '6aa860', 'efe0c4'
def Sit(f): return sit(breathe=.25 * wave(f), R=(-5.2, 20.3, 7.5), L=(5.2, 20.3, 7.5))
def Read(f):
    t = 1 if f in (5, 6) else 0; b = sit(lean=.07, chin=1, breathe=.2 * wave(f), R=(-4.8 + 6 * (f == 5) + 9 * (f == 6), 27.8 + 1.5 * t, 10.5), L=(5, 27.8, 10.5))
    b['props'] = [('box', (-2.9, 28.6, 12.2), (2.9, .5, 3.6), (0, .75, .22), PAPER), ('box', (2.9, 28.6, 12.2), (2.9, .5, 3.6), (0, .75, -.22), PAPER), ('box', (0, 27.7, 12.2), (6, .35, 4), (0, .75, 0), RED)]; return b
def Write(f):
    r = (-3.4 + 1.5 * (f % 4) / 3, DESK + .4 * (f % 2), 12 + .5 * wave(f)); b = sit(lean=.2, chin=2, R=r, L=(5.2, DESK - .4, 11)); b['props'] = [('cap', (r[0] + .4, r[1] - .4, r[2] + 1.6), (r[0] - 1.6, r[1] + 5.4, r[2] - .6), .75, .75, GOLD)]; return b
def Think(f): return sit(lean=.1, side=.05 + .03 * wave(f), head=(.5 * wave(f), 0, 0), R=(-2.4, 38.2, 9.2), L=(3.6, DESK - .5, 9.6), eR=(-.7, -1, .5))
def Type(f): return sit(lean=.13, chin=1, R=(-3.6, DESK + (1.5 if f % 2 else 0), 11.6 + .5 * (f % 3)), L=(3.6, DESK + (0 if f % 2 else 1.5), 11.6 + .5 * ((f + 1) % 3)))
def SitTalk(f): return sit(breathe=.2 * wave(f), side=.03 * wave(f), R=(-8.5, 28 + 3 * wave(f), 9.5), L=(5.2, 21, 7.5))
def Drink(f):
    u = [0, 0, .5, 1, 1, 1, .5, 0][f]; r = (-4.6 + 2.4 * u, 26 + 12.5 * u, 11 - .8 * u); b = sit(R=r, L=(5.2, 21, 7.5), eR=(-1, -.8, .2)); b['props'] = [('cap', (r[0] + .8, r[1] - .2, r[2] + 2.2), (r[0] + .8, r[1] + 3.2, r[2] + 2.2), 1.9, 2.1, CREAM)]; return b
def Relax(f): return sit(lean=-.13, breathe=.35 * wave(f), eyes=1, fR=(-4.8, 3.1, 11), fL=(4.8, 3.1, 11), R=(-3.5, 21, 8), L=(3.5, 21, 8)) if False else dict(sit(lean=-.13, breathe=.35 * wave(f), fR=(-4.8, 3.1, 11), fL=(4.8, 3.1, 11), R=(-3.5, 21, 8), L=(3.5, 21, 8)), eyes=1)
def SitWin(f):
    u = [0, .6, 1, .82, 1, .82, 1, .5][f]; b = sit(breathe=1.1 * u, lean=-.05 * u, R=(-9 - 5.6 * u, 24 + 19 * u, 6 - 2 * u), L=(7 + 1.5 * u, 24 + 6 * u, 8.5), eR=(-1, -.5, .1), eL=(1, -.4, 0)); b['eyes'] = 1; return b
def SitFail(f):
    s = .9 * wave(f * 2); b = sit(lean=.2, chin=2, head=(s, -.6, 0), R=(-10.2 + s, 45, 6.4), L=(10.2 + s, 45, 6.4), eR=(-1, .1, .1), eL=(1, .1, .1)); b['eyes'] = 2; return b
def SitSigh(f):
    u = [.4, .8, 1, 1, 1, 1, .8, .5][f]; b = sit(lean=.3 * u, chin=2, head=(0, -.8 * u, .4), R=(-6, 20, 8), L=(6, 20, 8)); b['eyes'] = 2; return b
def Talk(f): return body(breathe=.25 * wave(f), R=(-9.4, 28 + 3.4 * wave(f), 8.4), L=(8.6, 23, 3))
def Prep(f):
    u = [1, .5, 0, .1, 1, .5, 0, .1][f]; r = (-3.2, 26 + 5.5 * u, 11.2); b = body(lean=.17, chin=2, R=r, L=(3.4 + .8 * (f // 4), 26, 11.4)); b['props'] = [('box', (r[0], r[1] - .3, r[2] + 4), (.45, 1.9, 3.4), (0, 0, 0), STEEL)]; return b
def Knead(f): u = .5 + .5 * wave(f); return body(lean=.14 + .16 * u, chin=2, R=(-3.4, 25.8, 9.2 + 3.4 * u), L=(3.4, 25.8, 9.2 + 3.4 * u))
def Stir(f):
    r = (-3 + 2.2 * wave(f), 30.5, 10.6 + 1.6 * wave(f, PI / 2)); b = body(lean=.1, chin=1, R=r, L=(6, 26.5, 10)); b['props'] = [('cap', (r[0] * .6, 24.4, r[2] + 1.8), (r[0], r[1] + 3, r[2] + .3), .8, .8, WOOD)]; return b
def Serve(f):
    u = [0, .4, .8, 1, 1, .8, .4, 0][f]; z = 9 + 4 * u; b = body(lean=.1 * u, R=(-4.4, 28.5, z), L=(4.4, 28.5, z)); b['props'] = [('ell', (0, 29.2, z + 1.6), (7.6, .9, 5), WOOD), ('cap', (-1.8, 30.3, z + 1.8), (-1.8, 32.6, z + 1.8), 1.7, 1.9, CREAM), ('ell', (2.7, 30.6, z + 1.6), (2.1, 1.4, 1.8), GOLD)]; return b
def Register(f): u = [0, 1, 0, 1, 0, 0, .3, .3][f]; return body(lean=.1, chin=1, R=(-3.5 + 2 * (f % 3), 29 - 1.4 * u, 11.6), L=(5, 26.5, 10))
def Sweep(f):
    s = wave(f); a = np.array([4.5 + .6 * s, 37, 8.4]); e = np.array([-8 + 5 * s, 3.4, 13.5]); at = lambda u: (a * (1 - u) + e * u).tolist(); b = body(lean=.13, twist=.12 * s, chin=1, R=at(.36), L=at(.1), fR=(-4.6, 3.1, -1.6), fL=(4.6, 3.1, 2.2)); b['props'] = [('cap', a.tolist(), at(.93), .8, .8, WOOD), ('ell', (e[0], 3.2, e[2]), (4.6, 2.7, 2.4), GOLD)]; return b
def Shelf(f):
    u = [0, .35, .8, 1, 1, .8, .35, 0][f]; r = (-5.2, 27 + 21 * u, 10.4 - 2 * u); b = body(head=(0, 0, -.3 * u), chin=-1 * (u > .5), R=r, L=(5.6, 27 + 5 * u, 9), eR=(-.9, -.7, .4)); b['props'] = [('box', (r[0] + 1.4, r[1] + 2.4, r[2] + 1.6), (1.1, 3.4, 2.5), (0, 0, 0), TEAL)]; return b
def Paint(f):
    r = (-3 + 3 * wave(f), 35 + 3 * wave(f, PI / 2), 12.2); b = body(lean=.04, R=r, L=(6.4, 27.5, 9.4)); b['props'] = [('cap', (r[0] - .3, r[1] - .6, r[2] - 1), (r[0] + .9, r[1] + 1.3, r[2] + 5), .7, .8, WOOD), ('ell', (r[0] + 1, r[1] + 1.4, r[2] + 5.3), (1.1, 1.1, 1.1), RED), ('ell', (6.2, 29.2, 11.6), (4.4, .8, 3.2), CREAM), ('ell', (4.6, 30, 12.6), (1, .7, .9), TEAL), ('ell', (7.6, 30, 12.6), (1, .7, .9), GOLD), ('ell', (6.4, 30, 10.4), (1, .7, .9), RED)]; return b
def Exercise(f):
    u = [0, .35, .8, 1, 1, .8, .35, 0][f]; b = body(hip=20.8 - 4.2 * (1 - u), R=(-9.6 - .5 * u, 30 + 19 * u, 4 - 2 * u), L=(9.6 + .5 * u, 30 + 19 * u, 4 - 2 * u), fR=(-6.2, 3.1, .3), fL=(6.2, 3.1, .3), eR=(-1, -.4, 0), eL=(1, -.4, 0)); p = []
    for h in b['hands'].values(): p += [('cap', (h[0] - 3.2, h[1] + .3, h[2] + 1), (h[0] + 3.2, h[1] + .3, h[2] + 1), .8, .8, STEEL), ('ell', (h[0] - 3.8, h[1] + .3, h[2] + 1), (1.2, 2.2, 2.2), INK), ('ell', (h[0] + 3.8, h[1] + .3, h[2] + 1), (1.2, 2.2, 2.2), INK)]
    b['props'] = p; return b
def Ball(f):
    y = [21, 15, 8, 5.2, 8, 13, 18, 21][f]; u = max(0, (y - 10) / 11); b = body(hip=19.6 + .5 * u, lean=.17, R=(-8.2, 23 + 3.4 * u, 9.4), L=(8.4, 27, 6.5), fR=(-5.4, 3.1, -2), fL=(5.4, 3.1, 3)); b['props'] = [('ell', (-8.2, y, 11.6), (4.3, 4.3, 4.3), 'd8803c')]; return b
def Guitar(f):
    s = wave(f * 2); b = body(side=.03 * wave(f), breathe=.2 * wave(f), chin=1, R=(-3.4, 26.8 + 2.2 * s, 12.6), L=(9.8, 32.4 + .7 * (f // 4), 8.8)); b['props'] = [('ell', (-3.6, 25.4, 9.8), (6, 5.4, 1.9), WOOD), ('ell', (1, 27.4, 9.8), (4.6, 4.3, 1.8), WOOD), ('ell', (-1, 26.6, 11.6), (1.7, 1.7, .6), INK), ('cap', (3.4, 28.6, 9.8), (14, 33.2, 8.6), 1.05, .95, '7a5038'), ('ell', (15, 33.7, 8.6), (1.9, 1.6, 1), '7a5038')]; return b
def Water(f):
    u = [0, .4, 1, 1, 1, 1, .4, 0][f]; r = (-4, 29 - 1 * u, 10.5); b = body(lean=.1 * u, chin=1, R=r, L=(3, 26.5, 9.6)); b['props'] = [('ell', (-3.6, 26.4, 12.4), (2.9, 3, 3), TEAL), ('cap', (-3.6, 25.6, 14.6), (-3.6, 28 - 4 * u, 19.4), .9, .8, TEAL), ('ell', (-3.6, 28 - 4 * u, 20), (1.4, 1.2, 1.1), STEEL)] + ([('cap', (-3.6 + k, 21 - (f % 2) * 1.5 - 3 * abs(k), 21.4), (-3.6 + k, 18 - (f % 2) * 1.5 - 3 * abs(k), 21.8), .6, .5, '8cc8e4') for k in (-1.3, 0, 1.3)] if u == 1 else []); return b
def Point(f): u = .5 + .5 * wave(f); return body(twist=-.1, R=(-14, 38 + 3 * u, 3), L=(6.8, 25.5, 7.4), eR=(-.4, -1, -.2))
def Pour(f):
    u = [0, .3, .8, 1, 1, .8, .3, 0][f]; b = body(lean=.07, chin=1, R=(-4.6, 32.6 + 1.6 * u, 11), L=(4.2, 27.5, 11)); a, c = b['hands'][4], b['hands'][5]
    b['props'] = [('ell', (a[0] + 1.6 + u, a[1] + .2, a[2] + 2), (2.4, 2.2, 2.2), '68c8a8'), ('cap', (a[0] + 2 + u, a[1] + 1.2, a[2] + 2), (a[0] + 3 + 2 * u, a[1] + 4 - 3.6 * u, a[2] + 2), .95, .95, 'd4ecf0'), ('ell', (c[0], c[1] + 1.4, c[2] + 2), (2.6, 2.4, 2.4), 'a07ad0'), ('cap', (c[0], c[1] + 3, c[2] + 2), (c[0], c[1] + 5.6, c[2] + 2), 1, 1, 'd4ecf0')]; return b
def Tool(f):
    u = [1, .9, .3, 0, 0, .3, .7, 1][f]; r = (-3.6, 28 + 6.5 * u, 10.6 - 1.2 * u); b = body(lean=.15, chin=2, R=r, L=(3.6, 26, 11.4)); b['props'] = [('cap', (r[0], r[1] - .4, r[2] - .6), (r[0], r[1] + 2.4 * u, r[2] + 4.6), .8, .8, WOOD), ('box', (r[0], r[1] + 2.4 * u, r[2] + 5.2), (.9, 1.9, 1.2), (0, 0, 0), STEEL)]; return b
def legs(f): return WALK[f]
def Carry(f):
    q = legs(f); b = body(hip=q['hip'], fR=q['R'], fL=q['L'], lean=-.05, R=(-5.4, q['hip'] + 5.6, 9.6), L=(5.4, q['hip'] + 5.6, 9.6)); y = q['hip'] + 9.4; b['props'] = [('box', (0, y, 11.6), (5.6, 4.4, 4.2), (0, 0, 0), 'c89a64'), ('box', (0, y + .1, 11.8), (1, 4.5, 4.25), (0, 0, 0), 'e6cc98')]; b['step'] = q.get('step'); return b
def Tray(f):
    q = legs(f); h = q['hip']; b = body(hip=h, fR=q['R'], fL=q['L'], R=(-4.4, h + 9, 9.6), L=(4.4, h + 9, 9.6)); b['props'] = [('ell', (0, h + 9.8, 11), (7.8, .9, 5.2), WOOD), ('cap', (-2.4, h + 11, 11), (-2.4, h + 13.4, 11), 1.8, 2, CREAM), ('cap', (2.4, h + 11, 11), (2.4, h + 13.4, 11), 1.8, 2, 'e8a8a0')]; return b
def Win(f):
    u = [0, .6, 1, .85, 1, .85, 1, .4][f]; j = [-.8, 1.5, 3.6, 1.6, 0, 0, 0, 0][f]; b = body(hip=20.4 + j, breathe=.8 * u, R=(-9.4 - 5.4 * u, 25 + 22 * u + j, 5 - 3 * u), L=(9.6 + 3 * u, 25 + 9 * u + j, 5.5), fR=(-4.6, 3.1 + max(0, j), -.6), fL=(4.6, 3.1 + max(0, j), .8), eR=(-1, -.5, .1), eL=(1, -.5, 0)); b['eyes'] = 1; return b
def Nod(f): n = [0, 1, 2, 1, 0, 1, 2, 1][f]; b = body(breathe=.4, head=(0, -.45 * n, .2 * n), chin=n, R=(-8.8, 25.4, 5.2), L=(8.8, 25.4, 5.2), eR=(-1, .1, -.5), eL=(1, .1, -.5)); b['eyes'] = 1; return b
def FailHead(f):
    s = 1. * wave(f * 2); b = body(hip=20.2, lean=.1, chin=2, head=(s, -.5, 0), R=(-10.2 + s, 49.5, 4.4), L=(10.2 + s, 49.5, 4.4), eR=(-1, .1, .1), eL=(1, .1, .1)); b['eyes'] = 2; return b
def FailSlump(f):
    u = [.4, .8, 1, 1, 1, 1, .9, .6][f]; b = body(hip=20.8 - 1 * u, lean=.28 * u, chin=2, head=(0, -1 * u, .6), R=(-7, 20.5 - u, 7 * u), L=(7, 20.5 - u, 7 * u)); b['eyes'] = 2; return b
def Scratch(f): s = 1.3 * (f % 2); b = body(side=.08, head=(.6, 0, 0), R=(-10.4, 51 + s, 1), L=(8.6, 23, 3), eR=(-1, .05, 0)); b['eyes'] = 2; return b
def Pant(f):
    s = wave(f); b = body(hip=18.6, lean=.42, breathe=.5 * s, chin=2, head=(0, -.4 + .5 * s, .4), R=(-5.6, 18, 7.6), L=(5.6, 18, 7.6), fR=(-5.6, 3.1, -.4), fL=(5.6, 3.1, .6)); b['eyes'] = 2; return b
def Wave(f): return body(R=(-14 + 1.8 * wave(f * 2), 47, 2), L=(8.6, 23, 3), eR=(-1, -.5, 0), breathe=.2)
def Sleep(f): b = body(breathe=.35 * wave(f)); b['eyes'] = 1; b['headonly'] = True; return b
# name: (function, frames a second, hair motion)
POSES = {n: (globals()[n], fps, m) for n, fps, m in [('Sit', 4, 'Idle'), ('Read', 4, 'Idle'), ('Write', 7, 'Idle'), ('Think', 4, 'Idle'), ('Type', 8, 'Idle'), ('SitTalk', 5, 'Idle'), ('Drink', 4, 'Idle'), ('Relax', 3, 'Idle'), ('SitWin', 8, 'Walk'), ('SitFail', 7, 'Walk'), ('SitSigh', 5, 'Idle'),
 ('Talk', 5, 'Idle'), ('Prep', 9, 'Idle'), ('Knead', 7, 'Idle'), ('Stir', 7, 'Idle'), ('Serve', 6, 'Idle'), ('Register', 6, 'Idle'), ('Sweep', 7, 'Walk'), ('Shelf', 6, 'Idle'), ('Paint', 6, 'Idle'), ('Exercise', 8, 'Walk'), ('Ball', 10, 'Walk'), ('Guitar', 7, 'Idle'), ('Water', 5, 'Idle'), ('Point', 4, 'Idle'), ('Pour', 5, 'Idle'), ('Tool', 9, 'Idle'),
 ('Carry', 9, 'Walk'), ('Tray', 9, 'Walk'), ('Win', 8, 'Walk'), ('Nod', 7, 'Idle'), ('FailHead', 7, 'Walk'), ('FailSlump', 5, 'Idle'), ('Scratch', 6, 'Idle'), ('Pant', 6, 'Walk'), ('Wave', 7, 'Idle'), ('Sleep', 3, 'Idle')]}
