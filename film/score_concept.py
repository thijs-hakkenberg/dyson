"""Scores for the concept films and the expansion film, synthesised from scratch.

    python3 film/score_concept.py matrioshka|engine|expansion

Cue times follow film/src/concept/matrioshka.ts and engine.ts.
"""
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

from synth import SR, bell, clank, env, finish, low, pad, put, start, thud

FILM = sys.argv[1]
END = {'matrioshka': 148.0, 'engine': 146.0, 'expansion': 154.0}[FILM]
rng = start(END, {'matrioshka': 11, 'engine': 23, 'expansion': 37}[FILM])

# (start, length, pad notes, bass, level)
CH = {
    # E minor, cooler shell by shell; the lights go out at 121; one warm chord for the heat that is left
    'matrioshka': [
        (0, 9, (52, 59, 64, 67), 40, .32), (8, 8, (48, 55, 64, 67), 36, .36), (15.5, 9, (50, 57, 62, 66), 38, .38), (24, 7, (47, 54, 62, 66), 35, .36), (30.5, 8, (52, 59, 64, 71), 40, .44),
        (38.5, 7, (48, 55, 60, 64), 36, .32), (45, 7, (55, 59, 62, 66), 43, .36), (51.5, 8, (50, 57, 62, 69), 38, .40), (59, 8, (52, 59, 67, 71), 40, .44),
        (67, 7.5, (48, 52, 55, 62), 36, .34), (74, 9, (50, 57, 64, 69), 38, .58), (82.5, 6, (52, 59, 64, 71), 40, .64), (88, 5.5, (48, 55, 64, 67), 36, .60), (93, 6, (47, 54, 62, 66), 35, .56), (98.5, 9, (45, 52, 60, 67), 33, .56),
        (107, 7.5, (52, 59, 66, 71), 40, .30), (114, 8, (48, 55, 66, 71), 36, .28), (128, 9, (55, 59, 62, 69), 43, .34), (136.5, 11, (52, 59, 64, 68), 40, .36)],
    # A minor to A major: a small push for a very long time
    'engine': [
        (0, 10, (57, 60, 64, 71), 33, .30), (9.5, 9, (53, 60, 64, 69), 41, .34), (18, 8, (50, 57, 65, 69), 38, .38), (25.5, 9, (55, 59, 62, 69), 43, .34), (34, 10, (57, 64, 67, 71), 45, .46),
        (43.5, 8, (53, 57, 60, 67), 41, .52), (51, 9.5, (50, 57, 62, 65), 38, .50), (60, 8, (55, 60, 64, 67), 36, .36), (67.5, 8, (52, 59, 62, 68), 40, .40),
        (75, 8, (57, 60, 64, 69), 33, .70), (82.5, 8, (53, 60, 65, 69), 41, .66), (90, 9, (55, 62, 67, 71), 43, .60), (98.5, 9, (57, 60, 64, 71), 45, .42), (107, 9, (53, 60, 64, 67), 41, .36), (115.5, 8, (55, 59, 62, 69), 43, .42), (123, 9, (57, 61, 64, 71), 45, .50), (131.5, 14, (57, 61, 64, 69), 33, .40)],
    # D minor to F major, growing with the count; almost nothing left when the swarm is seen from afar
    'expansion': [
        (0, 9, (50, 57, 62, 65), 38, .30), (8.5, 10, (53, 60, 65, 69), 41, .36), (18, 6, (50, 57, 62, 69), 38, .34), (23.5, 6.5, (55, 58, 62, 67), 43, .36),
        (29.5, 6, (50, 57, 62, 65), 38, .40), (35.5, 6, (53, 57, 60, 65), 41, .48), (41.5, 5, (48, 55, 60, 64), 36, .56), (46.5, 7.5, (50, 57, 62, 69), 38, .66),
        (54, 7.5, (58, 62, 65, 70), 34, .64), (61.5, 9, (53, 60, 65, 69), 41, .62), (70.5, 7.5, (55, 58, 62, 65), 43, .38), (78, 9, (57, 60, 64, 69), 33, .50),
        (87, 9.5, (50, 57, 62, 65), 38, .32), (96.5, 3, (57, 60, 64, 67), 33, .34), (99.5, 7, (58, 62, 65, 70), 34, .60), (106.5, 9, (53, 60, 65, 72), 41, .62),
        (115.5, 9, (48, 55, 62, 67), 36, .40), (124.5, 9, (50, 57, 65, 69), 38, .34), (133.5, 8, (55, 58, 62, 69), 43, .28), (140, 14, (53, 60, 65, 69), 41, .34)],
}[FILM]
for t, d, notes, b, g in CH:
    pad(t, d + 2.2, notes, g * 0.30, 0.40 + 0.25 * g)
    low(t, d + 1.0, b, g * 0.30)


def pulse(a, b, step, level, up=12, stride=5):
    """Bells running through the current chord from a to b; `step` and `level` are (start, end)."""
    t, i = a, 0
    while t < b:
        g = next(c for c in reversed(CH) if c[0] <= t)
        notes = [n + up for n in g[2]] + [n + up + 12 for n in g[2]]
        u = (t - a) / (b - a)
        bell(t, notes[(i * stride) % 8], (level[0] + (level[1] - level[0]) * u) * min(1, 8 * u, 8 * (1 - u) + 0.05), 0.8 * np.sin(i * 1.7), 2.0)
        t += step[0] * (step[1] / step[0]) ** u
        i += 1


def sweep(a, d, f0, f1, g):
    n = int(d * SR)
    put(a, np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, n)) / SR) * env(n, d * 0.45, d * 0.45), 0, g, 0.3)


def hiss(a, d, lo, hi, g, pan=0.0):
    n = int(d * SR)
    put(a, sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * env(n, d * 0.3, d * 0.35), pan, g, 0.3)


if FILM == 'matrioshka':
    for t, m in [(1.8, 76), (3.0, 83), (4.2, 79), (6.0, 78), (128.6, 76), (129.8, 83), (131.0, 79), (138.0, 76), (139.2, 80), (140.4, 83), (142.4, 88)]:
        bell(t, m, 0.16, 0.15, 5.5)
    pulse(12, 73, (0.6, 0.6), (0.02, 0.05))
    pulse(74, 107, (0.5, 0.14), (0.05, 0.07), 12, 3)  # the doublings
    for k in range(6):  # each doubling of the factories, then each shell closing
        clank(30.3 + 0.85 * k, 0.03, 0.5 - 0.2 * k)
    for t, f in ((81.5, 66), (89, 58), (93, 50), (99, 43), (107, 36)):
        thud(t, f, 0.34)
    for k in range(7):  # coilgun shots
        thud(13.7 + 1.6 * k, 44, 0.16)
        sweep(12.1 + 1.6 * k, 1.7, 70, 520, 0.035)
    for k in range(9):
        clank(50.2 + 1.05 * k, 0.022, 0.6 * (-1) ** k)
    # one signal crossing: a far bell, and its answer eleven seconds later
    bell(109, 95, 0.12, -0.9, 5)
    bell(120, 95, 0.12, 0.9, 5)
    sweep(64, 8, 45, 80, .12), sweep(98, 9, 90, 38, .14), sweep(120, 4, 70, 30, .16)
elif FILM == 'expansion':
    for t, m in [(1.8, 81), (3.0, 77), (4.2, 74), (6.0, 81), (133.5, 77), (134.8, 81), (136.2, 84), (141.0, 77), (142.2, 81), (143.4, 84), (145.4, 89)]:
        bell(t, m, 0.16, 0.15, 5.5)
    pulse(17.5, 30, (0.6, 0.6), (0.02, 0.04))
    pulse(30, 48.5, (0.6, 0.12), (0.035, 0.06), 12, 3)  # the copying speeds up
    pulse(53, 71, (0.15, 0.15), (0.055, 0.045), 12, 3)
    pulse(71, 87, (0.45, 0.3), (0.03, 0.05))
    pulse(90.5, 95, (0.4, 0.1), (0.03, 0.05), 12, 3)  # laying the thousand, then all
    pulse(98.5, 105.5, (0.3, 0.09), (0.04, 0.06), 12, 3)
    pulse(116, 139, (0.4, 0.9), (0.04, 0.02))
    for k in range(9):  # nine doublings
        thud(30 + 2 * k + 1.8, 66 - 3 * k, 0.16 + 0.035 * k)
        clank(30.4 + 2 * k, 0.022, 0.6 * (-1) ** k)
    for k in range(12):
        clank(54.5 + 1.2 * k, 0.02, 0.7 * (-1) ** k)
    thud(95, 50, 0.4), thud(105, 38, 0.6)
    sweep(9, 8, 45, 80, .10), sweep(44, 6, 60, 130, .14), sweep(98, 7, 50, 120, .16), sweep(112, 7, 90, 38, .14)
    hiss(54, 15, 60, 420, 0.14), hiss(72, 14, 200, 900, 0.05)
else:
    for t, m in [(1.8, 81), (3.0, 88), (4.2, 84), (6.2, 83), (124.4, 81), (125.6, 88), (126.8, 85), (134.0, 81), (135.2, 85), (136.4, 88), (138.6, 93)]:
        bell(t, m, 0.16, 0.15, 5.5)
    pulse(24, 75, (0.6, 0.6), (0.025, 0.05))
    pulse(75, 98, (0.3, 0.3), (0.05, 0.05), 12, 3)
    pulse(103, 131, (0.9, 0.3), (0.03, 0.05))
    hiss(43, 18, 60, 420, 0.24), hiss(60, 15, 300, 1400, 0.05), hiss(74.5, 18, 35, 180, 0.6), hiss(75, 16, 180, 900, 0.10)
    for t, f in ((75.2, 38), (76.4, 34)):
        thud(t, f, 0.5)
    sweep(11, 9, 40, 80, .12), sweep(20, 7, 90, 50, .08), sweep(42, 6, 80, 40, .10), sweep(87, 8, 45, 85, .12), sweep(103, 8, 85, 38, .12)
finish(Path(__file__).parent / 'out' / f'score-{FILM}.wav')
