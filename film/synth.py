"""Small synthesiser shared by the film scores (no samples). Call start(seconds) first, finish(path) last."""
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def start(seconds, seed=7):
    global N, rng, mix, wet
    N = int(SR * seconds)
    rng = np.random.default_rng(seed)
    mix = np.zeros((2, N))
    wet = np.zeros((2, N))
    return rng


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


def thud(t, f, g, pan=0.0):
    tt = np.arange(int(0.5 * SR)) / SR
    put(t, np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt * 30))) * np.exp(-tt * 11), pan, g, 0.35)


def clank(t, g, pan=0.0):
    tt = np.arange(int(0.8 * SR)) / SR
    put(t, sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in ((311, 9), (787, 13), (1243, 19))) * np.minimum(1, tt / 0.003), pan, g, 0.8)


def finish(path):
    global mix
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
    out = Path(path)
    out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out), 'wb') as f:
        f.setnchannels(2), f.setsampwidth(2), f.setframerate(SR)
        f.writeframes((mix.T * 32767).astype('<i2').tobytes())
    print(out, 'peak', round(float(np.abs(mix).max()), 3), 'rms per 10 s', [round(float(np.sqrt(np.mean(mix[:, i:i + 10 * SR] ** 2))), 3) for i in range(0, N, 10 * SR)])
