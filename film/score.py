"""Original score for the film, synthesised from scratch (no samples).

    python3 film/score.py [out.wav]

Cue times follow film/src/story.ts.
"""
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

from synth import SR, bell, clank, env, finish, low, pad, put, start, thud

def L(t):
    """Times below are those of the earlier cut; two scenes got longer (see L in film/src/story.ts)."""
    return t + (9 if t >= 90 else 0) + (11 if t >= 168.2 else 0)


rng = start(L(234.0))

# Chords: (start, length, pad notes, bass, level). D minor opening, D major when the power comes home.
CH = [
    # hillside, lift-off, Earth, out to the asteroid
    (0, 9.5, (50, 57, 62, 65), 38, .30), (8.5, 10, (46, 58, 62, 65), 34, .42), (17.5, 9.5, (53, 57, 60, 67), 41, .40), (26, 10, (50, 57, 64, 65), 38, .30),
    # dig, carry, sort
    (35, 8, (50, 57, 62, 65), 38, .30), (42, 8, (55, 58, 62, 69), 43, .32), (49, 9, (46, 53, 62, 65), 34, .34), (57, 8, (48, 55, 64, 67), 36, .36),
    # melt, cast, leave
    (64, 8, (45, 57, 60, 64), 33, .42), (71, 7.5, (53, 57, 60, 65), 41, .42), (77.5, 7, (55, 58, 62, 67), 43, .34),
    # the Moon: dig, press, load, fire
    (83.5, 7.5, (50, 57, 62, 65), 38, .34), (90, 7, (46, 58, 62, 65), 34, .38), (96, 7.5, (45, 57, 61, 64), 33, .42), (103, 8, (50, 57, 62, 69), 38, .56), (110, 9, (53, 60, 65, 69), 41, .42),
    # the workshop, the kit, collector one, a thousand
    (118, 9, (48, 55, 64, 67), 36, .34), (126, 9, (46, 53, 58, 65), 34, .38), (134, 6, (48, 55, 60, 67), 36, .42), (139, 10, (53, 57, 65, 69), 41, .52), (148, 10, (55, 59, 62, 69), 43, .46),
    # the factory, the copy, the doubling
    (157, 6, (50, 57, 62, 65), 38, .34), (162, 8, (46, 58, 62, 69), 34, .42), (169, 8, (48, 55, 64, 67), 36, .46), (176, 7.5, (53, 60, 65, 69), 41, .50),
    # the swarm, and home
    (182.5, 6, (55, 62, 67, 71), 43, .54), (187.5, 7, (57, 61, 64, 69), 45, .62), (193.5, 7.5, (55, 59, 62, 71), 43, .66), (200, 10, (50, 57, 66, 69), 38, .66),
    (209, 9, (55, 59, 62, 66), 43, .54), (217, 8, (57, 61, 64, 69), 45, .42), (224, 10, (50, 57, 62, 66), 38, .40),
]
CH = sorted([(L(t), *c) for t, *c in CH] + [
    # carts to the press; the first collector leaves the factory
    (91, 9, (48, 55, 64, 67), 36, .36), (179, 10, (53, 57, 65, 69), 41, .50),
])
for t, d, notes, b, g in CH:
    pad(t, d + 2.2, notes, g * 0.30, 0.42 + 0.25 * g)
    low(t, d + 1.0, b, g * 0.30)

# Pulse: starts at the asteroid, doubles with the factories, fills out with the swarm
t = 32.0
i = 0
while t < L(209):
    g = next(c for c in reversed(CH) if c[0] <= t)
    notes = [n + 12 for n in g[2]] + [n + 24 for n in g[2]]
    step = 0.6 if t < L(101) else 0.3 if t < L(182) else 0.15
    lvl = np.interp(t, [L(x) for x in (32, 44, 70, 103, 118, 145, 176, 186, 198, 204, 209)], [0, .035, .045, .055, .04, .055, .06, .06, .075, .06, 0])
    bell(t, notes[(i * 5) % 8 if t < L(182) else (i * 3) % 8], lvl, 0.8 * np.sin(i * 1.7), 2.0)
    t += step
    i += 1

# Motif (D–A–F…): alone at the start, answered in major at the end
for t, m in [(2.0, 74), (3.2, 81), (4.4, 77), (6.4, 76), (139.0, 74), (140.2, 81), (141.4, 77), (143.4, 84), (220.0, 74), (221.2, 81), (222.4, 78), (224.4, 76), (227.5, 74), (228.7, 81), (229.9, 86)]:
    bell(L(t), m, 0.17, 0.15, 5.5)
for t, m in [(183.5, 74), (184.7, 81), (185.9, 77), (187.5, 84)]:  # it opens, as collector one did
    bell(t, m, 0.14, 0.15, 5.0)

# Launch: filtered noise that swells at ignition and thins out with altitude
n = int(15 * SR)
tt = np.arange(n) / SR
noise = rng.standard_normal(n)
rumble = sosfilt(butter(3, 130, 'low', fs=SR, output='sos'), noise) * 3.4 + sosfilt(butter(2, [180, 1100], 'band', fs=SR, output='sos'), noise) * 0.35 * np.exp(-tt / 5)
put(8.5, rumble * np.interp(tt, [0, .5, 2, 5, 9, 15], [0, .55, 1, .75, .25, 0]), 0, 0.42, 0.25)
# Wind over the grass, both visits
for a, d in ((0, 10), (L(217), 17)):
    n = int(d * SR)
    w = sosfilt(butter(2, [250, 900], 'band', fs=SR, output='sos'), rng.standard_normal(n))
    put(a, w * env(n, 2, 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * np.arange(n) / SR)), 0.2, 0.05, 0.1)
# Falls and rises on the longest moves
for a, d, f0, f1, g in ((26, 7, 90, 45, .10), (79, 6, 45, 80, .08), (149, 8, 40, 72, .10), (182, 9, 36, 72, .16), (203, 7, 100, 50, .10)):
    n, a = int(d * SR), L(a)
    x = np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, n)) / SR)
    put(a, x * env(n, d * 0.45, d * 0.45), 0, g, 0.3)

# Work: a soft thud per turn at the dig, a clank for each part latched, a deep note while the furnace burns
for k in range(14):
    thud(38.4 + 1.2 * k, 58, 0.16, 0.3 * (-1) ** k)
for k in range(8):
    clank(72 + 0.6 * k, 0.018, 0.3)
for k in range(4):
    thud(L(90) + 1.6 * k, 46, 0.24)
for k in range(3):
    thud(94.8 + 0.7 * k, 40, 0.2)  # the cart tips
for k in range(9):
    clank(L(120.5) + 0.95 * k, 0.022, 0.6 * (-1) ** k)
for k in range(6):
    clank(L(129.8) + 1.1 * k, 0.034, -0.4 + 0.16 * k)
for k in range(7):
    clank(L(169.5) + 0.9 * k, 0.026, 0.5 - 0.15 * k)
n = int(9 * SR)
put(63, sosfilt(butter(2, [40, 220], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * env(n, 2, 3), 0, 0.22, 0.3)
# Mass driver: a rising whine for each shot in earshot, then a dull crack
for k, g in enumerate((.10, .07, .045, .025)):
    a, n = L(103) + 3.2 * k, int(2.9 * SR)
    f = np.geomspace(55, 880, n)
    put(a, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.linspace(0.3, 1, n) * env(n, 0.1, 1.1), 0.5, g, 0.5)
    thud(a + 0.02, 40, 3 * g)

finish(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent / 'out' / 'score.wav')
