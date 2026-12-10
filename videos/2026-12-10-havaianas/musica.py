#!/usr/bin/env python3
"""Trilha de verão sintetizada do zero (sem sample, sem música de terceiros).
Tropical house leve: marimba, baixo, pad, bumbo, palmas, chimbal e shaker.
Uso: python3 musica.py saida.wav"""
import sys
import wave
import numpy as np

SR = 44100
DUR = 30.0
BPM = 112
B = 60 / BPM          # um tempo
N = int(SR * DUR)
mix_l = np.zeros(N)
mix_r = np.zeros(N)
lado = np.zeros(N)    # para o "pumping" (sidechain)
rng = np.random.default_rng(42)
FIM = 26.0            # entra a logo: bateria para, acorde soa

def nota(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def add(sig, t0, vol=1.0, pan=0.0, pump=True):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * vol
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    tgt = (mix_l, mix_r) if not pump else (pump_l, pump_r)
    tgt[0][i:i + len(sig)] += sig * l
    tgt[1][i:i + len(sig)] += sig * r

pump_l = np.zeros(N)
pump_r = np.zeros(N)

def env(n, a=0.003, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def marimba(f, dur=0.6):
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 6)
    s += 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 28)
    s += 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)
    return s * np.minimum(1, t / 0.002)

def baixo(f, dur):
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sign(np.sin(2 * np.pi * f * t))
    return s * np.minimum(1, t / 0.005) * np.exp(-t * 2.2) * np.minimum(1, (dur - t) / 0.02)

def pad(fs, dur):
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in fs:
        for det in (-0.12, 0, 0.12):
            s += np.sin(2 * np.pi * f * (1 + det / 100) * t + rng.uniform(0, 6))
            s += 0.3 * np.sin(2 * np.pi * 2 * f * (1 + det / 100) * t)
    s /= len(fs) * 4
    a = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.4)
    return s * a

def bumbo():
    n = int(SR * 0.35); t = np.arange(n) / SR
    f = 50 + 110 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) + 0.3 * np.exp(-t * 300) * rng.uniform(-1, 1, n)

def ruido(dur, dec, hp=True):
    n = int(SR * dur); t = np.arange(n) / SR
    x = rng.uniform(-1, 1, n)
    if hp:
        x = np.diff(np.concatenate([[0], x]))
    return x * np.exp(-t / dec) * np.minimum(1, t / 0.001)

def palma():
    s = np.zeros(int(SR * 0.3))
    for k, d in enumerate((0, 0.011, 0.022)):
        r = ruido(0.25, 0.05 if k == 2 else 0.012)
        i = int(d * SR); s[i:i + len(r)] += r[: len(s) - i]
    return s

# acordes: Lá menor, Fá, Dó, Sol (um por compasso)
ACORDES = [(57, [69, 72, 76]), (53, [65, 69, 72]), (48, [64, 67, 72]), (55, [67, 71, 74])]
# melodia da marimba (tempo em colcheias, nota MIDI), um padrão por acorde
MELO = [
    [(0, 76), (1.5, 79), (3, 81), (4, 79), (5.5, 76), (7, 74)],
    [(0, 72), (1.5, 76), (3, 77), (4, 76), (5.5, 72), (7, 69)],
    [(0, 72), (1.5, 76), (3, 79), (4, 81), (5.5, 79), (7, 76)],
    [(0, 74), (1.5, 79), (3, 83), (4, 81), (5.5, 79), (7, 74)],
]
COMP = 4 * B
nbars = int(np.ceil(FIM / COMP))
for bar in range(nbars + 1):
    t0 = bar * COMP
    if t0 >= FIM:
        break
    raiz, acorde = ACORDES[bar % 4]
    add(pad([nota(m) for m in acorde], min(COMP, FIM - t0) + 0.05), t0, 0.16, 0, True)
    # marimba: arpejo + melodia
    for c, m in MELO[bar % 4]:
        tt = t0 + c * B / 2
        if tt < FIM - 0.05:
            add(marimba(nota(m)), tt, 0.32, -0.25 if c % 2 else 0.25)
    for k in range(8):
        tt = t0 + k * B / 2
        if tt < FIM - 0.05 and k % 2 == 1:
            add(marimba(nota(acorde[k // 2 % 3] - 12), 0.35), tt, 0.13, 0.4)
    # baixo: tresillo (3+3+2 colcheias)
    if bar >= 1:
        for c, d in ((0, 1.4), (1.5, 1.4), (3, 0.9)):
            for meia in (0, 4):
                tt = t0 + (c + meia) * B / 2 * 1
                if tt < FIM:
                    add(baixo(nota(raiz - 12), d * B / 2 * 1.6), tt, 0.42, 0, True)
    # bateria
    for k in range(4):
        tt = t0 + k * B
        if tt >= FIM:
            break
        if bar >= 1 or k >= 2:
            add(bumbo(), tt, 0.9, 0, False)
            lado[int(tt * SR):int(tt * SR) + int(0.001 * SR)] = 1
        if bar >= 1 and k in (1, 3):
            add(palma(), tt, 0.2, 0.05, False)
        if tt + B / 2 < FIM:
            add(ruido(0.12, 0.035), tt + B / 2, 0.07 if bar >= 1 else 0.035, 0.3, False)  # chimbal aberto no contratempo
        for q in range(4):  # shaker em semicolcheias
            tq = tt + q * B / 4
            if tq < FIM:
                add(ruido(0.05, 0.012), tq, 0.022 + 0.014 * (q % 2), -0.35, False)

# sidechain: abaixa o que for "pump" a cada bumbo
env_sc = np.ones(N)
idx = np.nonzero(lado)[0]
tt = np.arange(int(SR * B)) / SR
curva = 1 - 0.55 * np.exp(-tt / 0.09)
for i in idx:
    j = min(N, i + len(curva)); env_sc[i:j] = np.minimum(env_sc[i:j], curva[: j - i])
mix_l += pump_l * env_sc
mix_r += pump_r * env_sc

# subida antes da logo (24,0 a 25,0) e prato + acorde final
n = int(SR * 1.0); t = np.arange(n) / SR
sub = rng.uniform(-1, 1, n); sub = np.diff(np.concatenate([[0], sub])) * (t / 1.0) ** 2
add(sub, FIM - 1.0, 0.1, 0, False)
add(ruido(2.5, 0.7) * 0.6, FIM, 0.12, 0, False)
add(bumbo(), FIM, 1.0, 0, False)
final = [69, 72, 76, 81]
add(pad([nota(m) for m in final], DUR - FIM), FIM, 0.55, 0, False)
for k, m in enumerate(final):
    add(marimba(nota(m), 3.0), FIM + k * 0.09, 0.45, (k - 1.5) * 0.25, False)
add(baixo(nota(45 - 12), 3.0), FIM, 0.4, 0, False)

# saída: fade nos últimos 1,8 s e normalização de pico
st = np.stack([mix_l, mix_r], 1)
fade = np.ones(N); nf = int(SR * 1.8); fade[-nf:] = np.linspace(1, 0, nf) ** 1.5
st *= fade[:, None]
st = np.tanh(st * 1.1) / np.tanh(1.1)
st /= np.max(np.abs(st)) / 0.9
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('pronto:', sys.argv[1])
