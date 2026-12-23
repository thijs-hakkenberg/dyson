"""Original score for the film, synthesised from scratch (no samples).

    publications/scripts/.venv/bin/python film/score.py [out.wav]

Cue times follow film/src/story.ts.
"""
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR, DUR = 44100, 234.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
mix = np.zeros((2, N))
wet = np.zeros((2, N))
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, r):
    e = np.ones(n)
    a, r = min(int(a * SR), n // 2), min(int(r * SR), n // 2)
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    e[n - r:] = np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return e


def put(t, x, pan=0.0, gain=1.0, send=0.5):
    i = int(t * SR)
    x = x[: N - i] * gain
    for c, k in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
        mix[c, i:i + len(x)] += x * k
        wet[c, i:i + len(x)] += x * k * send


def pad(t, d, notes, gain, bright=0.5):
    n = int(d * SR)
    tt = np.arange(n) / SR
    for m in notes:
        for det, pan in ((-0.05, -0.7), (0.0, 0.0), (0.06, 0.7)):
            f, ph = hz(m + det), rng.random() * 6.28
            x = sum(np.sin(2 * np.pi * f * k * tt + ph * k + 0.3 * np.sin(2 * np.pi * 0.13 * tt + k)) * bright ** (k - 1) / k for k in range(1, 6))
            put(t, x * env(n, 3.0, 3.6) * (1 + 0.12 * np.sin(2 * np.pi * 0.09 * tt + ph)), pan, gain / 3, 0.6)


def bell(t, m, gain, pan=0.0, d=4.0):
    tt = np.arange(int(d * SR)) / SR
    f = hz(m)
    x = np.sin(2 * np.pi * f * tt + 1.4 * np.exp(-tt * 5) * np.sin(2 * np.pi * 2.0 * f * tt)) * np.exp(-tt * 1.5) + 0.25 * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt * 4)
    put(t, x * np.minimum(1, tt / 0.004), pan, gain, 0.9)


def low(t, d, m, gain):
    n = int(d * SR)
    tt = np.arange(n) / SR
    put(t, (np.sin(2 * np.pi * hz(m) * tt) + 0.3 * np.sin(4 * np.pi * hz(m) * tt)) * env(n, 1.5, 2.5), 0, gain, 0.1)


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
for t, d, notes, b, g in CH:
    pad(t, d + 2.2, notes, g * 0.30, 0.42 + 0.25 * g)
    low(t, d + 1.0, b, g * 0.30)

# Pulse: starts at the asteroid, doubles with the factories, fills out with the swarm
t = 32.0
i = 0
while t < 209:
    g = next(c for c in reversed(CH) if c[0] <= t)
    notes = [n + 12 for n in g[2]] + [n + 24 for n in g[2]]
    step = 0.6 if t < 101 else 0.3 if t < 182 else 0.15
    lvl = np.interp(t, [32, 44, 70, 103, 118, 145, 176, 186, 198, 204, 209], [0, .035, .045, .055, .04, .055, .06, .06, .075, .06, 0])
    bell(t, notes[(i * 5) % 8 if t < 182 else (i * 3) % 8], lvl, 0.8 * np.sin(i * 1.7), 2.0)
    t += step
    i += 1

# Motif (D–A–F…): alone at the start, answered in major at the end
for t, m in [(2.0, 74), (3.2, 81), (4.4, 77), (6.4, 76), (139.0, 74), (140.2, 81), (141.4, 77), (143.4, 84), (220.0, 74), (221.2, 81), (222.4, 78), (224.4, 76), (227.5, 74), (228.7, 81), (229.9, 86)]:
    bell(t, m, 0.17, 0.15, 5.5)

# Launch: filtered noise that swells at ignition and thins out with altitude
n = int(15 * SR)
tt = np.arange(n) / SR
noise = rng.standard_normal(n)
rumble = sosfilt(butter(3, 130, 'low', fs=SR, output='sos'), noise) * 3.4 + sosfilt(butter(2, [180, 1100], 'band', fs=SR, output='sos'), noise) * 0.35 * np.exp(-tt / 5)
put(8.5, rumble * np.interp(tt, [0, .5, 2, 5, 9, 15], [0, .55, 1, .75, .25, 0]), 0, 0.42, 0.25)
# Wind over the grass, both visits
for a, d in ((0, 10), (217, 17)):
    n = int(d * SR)
    w = sosfilt(butter(2, [250, 900], 'band', fs=SR, output='sos'), rng.standard_normal(n))
    put(a, w * env(n, 2, 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * np.arange(n) / SR)), 0.2, 0.05, 0.1)
# Falls and rises on the longest moves
for a, d, f0, f1, g in ((26, 7, 90, 45, .10), (79, 6, 45, 80, .08), (149, 8, 40, 72, .10), (182, 9, 36, 72, .16), (203, 7, 100, 50, .10)):
    n = int(d * SR)
    x = np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, n)) / SR)
    put(a, x * env(n, d * 0.45, d * 0.45), 0, g, 0.3)

# Work: a soft thud per turn at the dig, a clank for each part latched, a deep note while the furnace burns
def thud(t, f, g, pan=0.0):
    tt = np.arange(int(0.5 * SR)) / SR
    put(t, np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt * 30))) * np.exp(-tt * 11), pan, g, 0.35)


def clank(t, g, pan=0.0):
    tt = np.arange(int(0.8 * SR)) / SR
    put(t, sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in ((311, 9), (787, 13), (1243, 19))) * np.minimum(1, tt / 0.003), pan, g, 0.8)


for k in range(14):
    thud(38.4 + 1.2 * k, 58, 0.16, 0.3 * (-1) ** k)
for k in range(8):
    clank(72 + 0.6 * k, 0.018, 0.3)
for k in range(4):
    thud(89.6 + 1.6 * k, 46, 0.24)
for k in range(9):
    clank(120.5 + 0.95 * k, 0.022, 0.6 * (-1) ** k)
for k in range(6):
    clank(129.8 + 1.1 * k, 0.034, -0.4 + 0.16 * k)
for k in range(7):
    clank(169.5 + 0.9 * k, 0.026, 0.5 - 0.15 * k)
n = int(9 * SR)
put(63, sosfilt(butter(2, [40, 220], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * env(n, 2, 3), 0, 0.22, 0.3)
# Mass driver: a rising whine for each shot in earshot, then a dull crack
for k, g in enumerate((.10, .07, .045, .025)):
    a, n = 103 + 3.2 * k, int(2.9 * SR)
    f = np.geomspace(55, 880, n)
    put(a, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.linspace(0.3, 1, n) * env(n, 0.1, 1.1), 0.5, g, 0.5)
    thud(a + 0.02, 40, 3 * g)

# Hall: exponentially decaying noise
L = int(3.6 * SR)
for c in range(2):
    ir = sosfilt(butter(1, 5200, 'low', fs=SR, output='sos'), rng.standard_normal(L)) * np.exp(-np.arange(L) / SR * 1.9)
    ir /= np.sqrt(np.sum(ir ** 2))
    mix[c] = mix[c] + 0.42 * fftconvolve(wet[c], ir)[:N]
mix = sosfilt(butter(2, 28, 'high', fs=SR, output='sos'), mix, axis=1)
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * 0.95) * 0.86
fade = np.ones(N)
fade[: SR] = np.linspace(0, 1, SR)
fade[-3 * SR:] = np.linspace(1, 0, 3 * SR) ** 1.5
mix *= fade
out = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent / 'out' / 'score.wav')
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), 'wb') as f:
    f.setnchannels(2), f.setsampwidth(2), f.setframerate(SR)
    f.writeframes((mix.T * 32767).astype('<i2').tobytes())
print(out, 'peak', round(float(np.abs(mix).max()), 3), 'rms per 10 s', [round(float(np.sqrt(np.mean(mix[:, i:i + 10 * SR] ** 2))), 3) for i in range(0, N, 10 * SR)])
