#!/usr/bin/env python3
"""Kit de efeitos sonoros estilo Jean Lino (@eujeanlino) — equivalentes limpos e originais.

Nenhum audio foi extraido dos videos do Jean nem de material pago dele.
Todos os sons sao sintetizados aqui, por codigo, a partir dos TIPOS de efeito
observados na analise dos 11 videos (../listas-efeitos-jean.md).
Licenca: originais do Kayke, uso livre nos videos dele.

Regras de qualidade aplicadas a todos os arquivos:
- inicio imediato (ataque de 1-3 ms, sem silencio no comeco) para o som cair
  no mesmo frame do movimento;
- fade-out limpo no fim (sem clique);
- pico normalizado, sem clipping;
- WAV 48 kHz, 16 bits, estereo.
"""
import math
import os
import wave

import numpy as np

SR = 48000
OUT = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(20261212)


def t(dur):
    return np.arange(int(SR * dur)) / SR


def env(dur, attack=0.002, decay_tau=None, fade_out=0.02):
    """Envelope: ataque quase imediato + decaimento exponencial + fade final."""
    x = t(dur)
    e = np.minimum(1.0, x / attack)
    if decay_tau:
        e = e * np.exp(-x / decay_tau)
    n_fade = int(SR * fade_out)
    if n_fade > 0:
        e[-n_fade:] *= np.linspace(1.0, 0.0, n_fade) ** 1.5
    return e


def chirp(dur, f0, f1, curve="exp"):
    x = t(dur)
    if curve == "exp":
        f = f0 * (f1 / f0) ** (x / dur)
    else:
        f = f0 + (f1 - f0) * (x / dur)
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase)


def noise(dur):
    return rng.standard_normal(int(SR * dur))


def lowpass_varying(x, fc_array):
    """One-pole passa-baixas com corte variando no tempo."""
    y = np.zeros_like(x)
    state = 0.0
    for i in range(len(x)):
        alpha = 1.0 - math.exp(-2 * math.pi * fc_array[i] / SR)
        state += alpha * (x[i] - state)
        y[i] = state
    return y


def bandpass_sweep(dur, fc_array, width=2.2):
    """Passa-banda aproximado: LP(corte alto) - LP(corte baixo), varrendo."""
    n = noise(dur)
    hi = lowpass_varying(n, fc_array * width)
    lo = lowpass_varying(n, fc_array / width)
    return hi - lo


def bell(dur, peak_at=0.45, attack=0.003):
    """Envelope sino para whoosh: sobe ate peak_at e desce, ataque imediato pequeno."""
    x = t(dur)
    e = np.where(
        x < dur * peak_at,
        (x / (dur * peak_at)) ** 1.4,
        ((dur - x) / (dur * (1 - peak_at))) ** 1.6,
    )
    # piso inicial para o som comecar no frame 0, sem clique
    e = 0.08 + 0.92 * e
    e *= np.minimum(1.0, x / attack)
    n_fade = int(SR * 0.015)
    e[-n_fade:] *= np.linspace(1.0, 0.0, n_fade)
    return e


def pan(mono, start=-0.6, end=0.6):
    """Pan estereo suave de start para end (-1 esquerda, +1 direita)."""
    p = np.linspace(start, end, len(mono))
    left = mono * np.sqrt((1 - p) / 2) * math.sqrt(2)
    right = mono * np.sqrt((1 + p) / 2) * math.sqrt(2)
    return np.column_stack([left, right])


def stereo(mono):
    return np.column_stack([mono, mono])


def save(name, data, peak=0.5):
    """Normaliza o pico, grava WAV 48kHz/16bits estereo."""
    if data.ndim == 1:
        data = stereo(data)
    m = np.max(np.abs(data))
    if m > 0:
        data = data / m * peak
    pcm = (np.clip(data, -1, 1) * 32767).astype(np.int16)
    path = os.path.join(OUT, name)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    dur = len(data) / SR
    peak_db = 20 * math.log10(np.max(np.abs(data)))
    rms_db = 20 * math.log10(np.sqrt(np.mean(data ** 2)) + 1e-12)
    print(f"{name:28s} {dur:5.2f}s  pico {peak_db:6.1f} dBFS  RMS {rms_db:6.1f} dBFS")
    return name


def pop(dur=0.16, f0=880, f1=340, tau=0.035):
    body = chirp(dur, f0, f1) * env(dur, decay_tau=tau)
    click = noise(dur) * env(dur, decay_tau=0.004) * 0.25
    # suaviza o clique (passa-baixas fixo)
    click = lowpass_varying(click, np.full(len(click), 3500.0))
    return body + click


def clique(dur=0.09, freq=2100):
    n = noise(dur)
    hp = n - lowpass_varying(n, np.full(len(n), 1800.0))  # passa-altas
    tone = np.sin(2 * np.pi * freq * t(dur)) * env(dur, decay_tau=0.012) * 0.5
    return hp * env(dur, decay_tau=0.010) + tone


def main():
    # --- pops e cliques ---
    save("pop-elemento.wav", pop(0.16, 880, 340, 0.035))
    save("pop-pilula-cta.wav", pop(0.20, 1250, 480, 0.045) +
         0.35 * chirp(0.20, 2500, 960) * env(0.20, decay_tau=0.03))
    # clique + confirmacao (Seguir -> Seguindo)
    seg = np.zeros(int(SR * 0.30))
    c = clique(0.09, 1900)
    seg[:len(c)] += c * 0.9
    p = pop(0.20, 980, 520, 0.05)
    seg[int(SR * 0.07):int(SR * 0.07) + len(p)] += p
    save("clique-seguir.wav", seg)
    save("clique-maozinha.wav", clique(0.08, 2300), peak=0.42)
    save("tick-contador.wav",
         np.sin(2 * np.pi * 2000 * t(0.05)) * env(0.05, decay_tau=0.008) +
         0.4 * clique(0.05, 2600), peak=0.35)

    # pops em cascata: pitch subindo a cada card/icone (usar 1,2,3,4,5 em sequencia)
    for i, f0 in enumerate([620, 720, 830, 950, 1080], start=1):
        save(f"pop-cascata-{i}.wav", pop(0.15, f0, f0 * 0.42, 0.032))

    # --- whooshes ---
    dur = 0.45
    fc = 500 * (2600 / 500) ** np.sin(np.linspace(0, math.pi, int(SR * dur))) ** 1.2
    save("whoosh-transicao.wav", pan(bandpass_sweep(dur, fc) * bell(dur, 0.45)))

    dur = 0.65
    fc = 350 * (4200 / 350) ** (np.linspace(0, 1, int(SR * dur)) ** 1.5)
    sub = chirp(dur, 90, 180, curve="lin") * bell(dur, 0.75) * 0.5
    save("whoosh-circulo.wav",
         stereo(bandpass_sweep(dur, fc) * bell(dur, 0.72)) + stereo(sub))

    dur = 0.50
    fc = 5200 * (1100 / 5200) ** np.linspace(0, 1, int(SR * dur))
    save("swoosh-scan.wav", pan(bandpass_sweep(dur, fc, width=1.8) * bell(dur, 0.3),
                                start=0.6, end=-0.6))

    # --- ding / chime ---
    dur = 0.80
    ding = (np.sin(2 * np.pi * 1568 * t(dur)) +
            0.45 * np.sin(2 * np.pi * 2093 * t(dur)) +
            0.18 * np.sin(2 * np.pi * 3136 * t(dur))) * env(dur, decay_tau=0.22)
    save("ding-check.wav", ding)

    dur = 1.20
    chime = np.zeros(int(SR * dur))
    for i, f in enumerate([880, 1174.7, 1568]):
        note_dur = dur - i * 0.08
        note = (np.sin(2 * np.pi * f * t(note_dur)) +
                0.3 * np.sin(2 * np.pi * f * 2 * t(note_dur))) * \
               env(note_dur, decay_tau=0.30)
        start = int(SR * i * 0.08)
        chime[start:start + len(note)] += note
    save("chime-logo.wav", chime)

    # --- impacto e riser ---
    dur = 0.85
    boom = chirp(dur, 130, 42) * env(dur, attack=0.004, decay_tau=0.20)
    burst = lowpass_varying(noise(dur), np.full(int(SR * dur), 500.0)) * \
        env(dur, decay_tau=0.06) * 0.8
    save("boom-impacto.wav", boom + burst, peak=0.63)

    dur = 0.80
    fc = 400 * (3400 / 400) ** (np.linspace(0, 1, int(SR * dur)) ** 2)
    riser_env = (np.linspace(0, 1, int(SR * dur)) ** 2.2)
    riser_env *= np.minimum(1.0, t(dur) / 0.003)
    n_fade = int(SR * 0.03)
    riser_env[-n_fade:] *= np.linspace(1.0, 0.0, n_fade)
    tone = chirp(dur, 320, 1500) * riser_env * 0.35
    save("riser-virada.wav",
         stereo(bandpass_sweep(dur, fc) * riser_env) + stereo(tone), peak=0.45)


if __name__ == "__main__":
    main()
