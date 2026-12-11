#!/usr/bin/env python3
"""Efeitos sonoros sintetizados (sem banco de sons, sem direitos autorais).

Uso:
  python3 sons.py lista.txt saida.wav --duracao 27.75
lista.txt: uma linha por som, "segundo tipo [volume]". Ex.: "2.50 notificacao 0.8".
Tipos sintetizados: whoosh, notificacao, pop, sucesso, encaixe, clique, tick.

Sons do Kayke (pasta assets/sons, baixar antes com scripts/baixar_sons.py):
  "segundo | pedaço do nome | volume | duração | adianto"
  Ex.: "4.55 | UI, Swipe 02 | 0.8 | 0.7 | 0.15"
  O nome é procurado por pedaço (sem diferenciar maiúscula) e tem que achar um só arquivo.
  O silêncio do começo do arquivo é cortado sozinho. Duração (opcional) corta o som com fade.
  Adianto (opcional) faz o som começar antes do segundo dado (whoosh: pico no corte).
Regra do Kayke: poucos sons (cerca de 8), só nos momentos principais.
Juntar com o vídeo: ffmpeg -i mudo.mp4 -i sons.wav -c:v copy -c:a aac -b:a 192k -shortest final.mp4
"""
import argparse
import os
import subprocess
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def env(n, ataque=0.005, queda=0.15):
    t = np.arange(n) / SR
    return np.clip(t / max(ataque, 1e-4), 0, 1) * np.exp(-t / queda)


def tom(f, dur, queda=0.15, harm=(1, 0.3, 0.1)):
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(harm))
    return s * env(len(t), 0.003, queda)


def passa_banda(x, freqs, q=0.9, bloco=256):
    """Biquad passa-banda (RBJ) com a frequência central mudando a cada bloco."""
    out = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(0, len(x), bloco):
        w = 2 * np.pi * freqs[i] / SR
        al = np.sin(w) / (2 * q)
        a0, a1, a2 = 1 + al, -2 * np.cos(w), 1 - al
        b0, b2 = al / a0, -al / a0
        a1, a2 = a1 / a0, a2 / a0
        for j in range(i, min(i + bloco, len(x))):
            y = b0 * x[j] + b2 * x2 - a1 * y1 - a2 * y2
            x2, x1, y2, y1 = x1, x[j], y1, y
            out[j] = y
    return out


def whoosh(dur=0.45):
    n = int(dur * SR)
    p = np.linspace(0, 1, n)
    s = passa_banda(rng.standard_normal(n), 300 + 2600 * np.sin(np.pi * p) ** 1.5)
    return s * np.sin(np.pi * p) ** 2 * 1.6


def notificacao():
    s = np.zeros(int(0.8 * SR))
    a, b = tom(1318.5, 0.5, 0.18, (1, 0.15)), tom(1760, 0.6, 0.25, (1, 0.15))
    s[:len(a)] += a
    k = int(0.09 * SR)
    s[k:k + len(b)] += b
    return s * 0.6


def pop():
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    f = 900 * np.exp(-t * 30) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.025)


def sucesso():
    s = np.zeros(int(0.95 * SR))
    for i, f in enumerate((783.99, 987.77, 1318.5)):
        a = tom(f, 0.7, 0.22, (1, 0.2, 0.05))
        k = int(i * 0.07 * SR)
        s[k:k + len(a)] += a * 0.5
    return s


def encaixe():
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    corpo = np.sin(2 * np.pi * (180 * np.exp(-t * 18) + 60) * t) * env(n, 0.001, 0.06)
    return corpo + rng.standard_normal(n) * env(n, 0.0005, 0.004) * 0.5


def clique():
    n = int(0.04 * SR)
    return (rng.standard_normal(n) * 0.4 + np.sin(2 * np.pi * 2400 * np.arange(n) / SR)) * env(n, 0.0005, 0.006)


def tick():
    n = int(0.03 * SR)
    return np.sin(2 * np.pi * 3200 * np.arange(n) / SR) * env(n, 0.0005, 0.004) * 0.5


PASTA_SONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sons')


def arquivo(nome, dur=None, tom=0.0):
    achados = [f for f in os.listdir(PASTA_SONS)
               if f.lower().endswith(('.mp3', '.wav')) and nome.lower() in f.lower()]
    if len(achados) != 1:
        raise SystemExit(f'som "{nome}": achei {len(achados)} arquivos {achados[:5]}'
                         + ('' if achados else ' (rodou scripts/baixar_sons.py?)'))
    # estéreo e mudança de tom pelo resampler soxr (limpo); antes era mono e interpolação linear,
    # que deixava o som abafado e com chiado
    af = f'asetrate={SR}*{2 ** (tom / 12):.6f},aresample={SR}:resampler=soxr:precision=28' if tom else f'aresample={SR}:resampler=soxr'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(PASTA_SONS, achados[0]),
                          '-af', af, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, 2)
    pk = np.abs(x).max()
    if pk <= 0:
        return x
    x = x / pk
    x = x[max(0, np.argmax(np.abs(x).max(1) > 0.1) - int(0.005 * SR)):]  # corta o silêncio do começo
    # iguala pelo volume que se ouve (trecho de 50 ms mais forte), não pelo pico: som com um clique
    # no começo e o corpo baixo ficava quase mudo (o Kayke ouviu o vídeo "sem efeito")
    w = int(0.05 * SR)
    if len(x) > w:
        rms = np.sqrt(np.convolve((x * x).mean(1), np.ones(w) / w, 'valid')).max()
        x = x * (0.35 / max(rms, 1e-4))
    if dur:
        x = x[:int(dur * SR)].copy()
        f = min(len(x), int(0.06 * SR))
        x[len(x) - f:] *= np.linspace(1, 0, f)[:, None]
    return x


TIPOS = dict(whoosh=whoosh, notificacao=notificacao, pop=pop, sucesso=sucesso, encaixe=encaixe, clique=clique, tick=tick)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('lista')
    ap.add_argument('saida')
    ap.add_argument('--duracao', type=float, required=True)
    o = ap.parse_args()
    mix = np.zeros((int((o.duracao + 1) * SR), 2))
    for linha in open(o.lista, encoding='utf-8'):
        linha = linha.split('#')[0].strip()
        if not linha:
            continue
        if '|' in linha:
            p = [c.strip() for c in linha.split('|')] + ['', '', '', '']
            t, vol = float(p[0]), float(p[2] or 1)
            s = arquivo(p[1], float(p[3]) if p[3] else None, float(p[5] or 0)) * 0.6
            t -= float(p[4] or 0)
        else:
            p = linha.split()
            t, tipo, vol = float(p[0]), p[1], float(p[2]) if len(p) > 2 else 1.0
            s = np.repeat(TIPOS[tipo]()[:, None], 2, axis=1)
            if tipo == 'whoosh':
                t -= 0.2  # o pico do whoosh cai no corte
        k = max(0, int(t * SR))
        mix[k:k + len(s)] += s[: len(mix) - k] * vol
    mix = mix[: int(o.duracao * SR)]
    # ganho fixo, sem saturação (o tanh de antes distorcia os sons mais fortes); se algum pico
    # passar de 0,95, só o trecho dele abaixa, com subida e descida suaves de 30 ms
    mix = mix * 0.96
    pk = np.abs(mix).max(1)
    g = np.minimum(1, 0.95 / np.maximum(pk, 1e-9))
    w = int(0.03 * SR)
    from numpy.lib.stride_tricks import sliding_window_view
    g = sliding_window_view(np.pad(g, w, constant_values=1), 2 * w + 1).min(1)  # abre antes e fecha depois do pico
    g = np.convolve(np.pad(g, w, mode='edge'), np.hanning(2 * w + 1) / np.hanning(2 * w + 1).sum(), 'valid')
    mix = mix * g[:, None]
    est = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(o.saida, 'wb') as wv:
        wv.setnchannels(2)
        wv.setsampwidth(2)
        wv.setframerate(SR)
        wv.writeframes(est.tobytes())
    print(f'sons: {o.saida}')


if __name__ == '__main__':
    main()
