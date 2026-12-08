#!/usr/bin/env python3
"""Trilha ambiente suave feita do zero (sem samples): pads macios + arpejo de pluck + grave leve.
Uso: python3 musica.py saida.wav [duracao]"""
import sys
import wave

import numpy as np

SR = 48000
saida = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 43.5
BPM = 92
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)
n = int(DUR * SR) + 8 * SR      # folga para notas que passam do fim
L = np.zeros(n)
R = np.zeros(n)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


# Fmaj9 - Am7 - Dm9 - Bbmaj7 (calmo, otimista)
ACORDES = [[53, 60, 64, 67, 69], [57, 60, 64, 67, 71], [50, 57, 60, 64, 65], [46, 53, 57, 62, 65]]
BAIXO = [41, 45, 38, 46]


def pad(m, t0, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    s = np.zeros_like(t)
    for k, a in [(1, 1), (2, .35), (3, .12), (4, .05)]:
        for d in (-0.06, 0.06):                     # leve desafinação = coro
            s += a * np.sin(2 * np.pi * f * k * (1 + d / 100 * k) * t + rng.uniform(0, 6))
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.0)
    i = int(t0 * SR)
    s = s * env * amp
    L[i:i + len(s)] += s * 0.9
    R[i:i + len(s)] += s * 1.1


def pluck(m, t0, amp, pan):
    t = np.arange(int(1.6 * SR)) / SR
    f = hz(m)
    s = (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t))
    s *= np.exp(-t * 4.5) * np.minimum(1, t / 0.004) * amp
    i = int(t0 * SR)
    L[i:i + len(s)] += s * (1 - pan)
    R[i:i + len(s)] += s * (1 + pan)


def grave(m, t0, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t / 0.05) * np.exp(-t * 0.9) * amp
    i = int(t0 * SR)
    L[i:i + len(s)] += s
    R[i:i + len(s)] += s


t = 0.0
c = 0
while t < DUR:
    ac = ACORDES[c % 4]
    for m in ac:
        pad(m, t, BAR + 1.0, 0.035)
    grave(BAIXO[c % 4], t, BAR, 0.16)
    grave(BAIXO[c % 4], t + 2 * BEAT, 2 * BEAT, 0.10)
    if t >= BAR * 1:                                   # arpejo entra no 2º compasso
        notas = [ac[1] + 12, ac[2] + 12, ac[3] + 12, ac[4] + 12, ac[3] + 12, ac[2] + 12, ac[4] + 12, ac[2] + 24]
        for k, m in enumerate(notas):
            pluck(m, t + k * BEAT / 2, 0.05 if k % 2 == 0 else 0.035, -0.4 if k % 2 else 0.4)
    t += BAR
    c += 1

# reverb simples: convolução com ruído decaindo
ir_t = np.arange(int(2.2 * SR)) / SR
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.0)
ir[0] = 0
ir /= np.sqrt((ir ** 2).sum())


def conv(x):
    N = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)]


L = L + 0.35 * conv(L)
R = R + 0.35 * conv(R)
m = int(DUR * SR)
L, R = L[:m], R[:m]
tt = np.arange(m) / SR
fade = np.minimum(1, tt / 1.5) * np.minimum(1, (DUR - tt) / 2.5)
st = np.stack([L * fade, R * fade], 1)
st /= np.abs(st).max() / 0.8
with wave.open(saida, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('musica:', saida, f'{DUR:.1f}s')
