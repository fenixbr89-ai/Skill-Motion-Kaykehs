#!/usr/bin/env python3
"""Gera os efeitos sonoros por código (sem arquivos de terceiros) e mistura com a narração.

Uso: python3 efeitos.py <video-mudo.mp4> <narracao.wav> <saida.mp4>

Poucos efeitos, só nos momentos principais (o Kayke prefere poucos; ver exemplos.md).
Os tempos estão no tempo da referência e são convertidos para o tempo da narração pelo
mesmo MAPA_P do video.html.
"""
import json
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 48000
DURACAO = 60.5


def env(n, ataque=0.004, queda=0.08):
    t = np.arange(n) / SR
    a = np.clip(t / ataque, 0, 1)
    return a * np.exp(-t / queda)


def ruido(n, seed):
    return np.random.default_rng(seed).standard_normal(n)


def passa_faixa(x, f_baixo, f_alto):
    """Filtro passa-faixa simples no domínio da frequência (f podem variar no tempo em blocos)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < f_baixo) | (f > f_alto)] = 0
    return np.fft.irfft(X, len(x))


def whoosh(dur=0.42, seed=1, f0=500, f1=3800):
    """Ruído com faixa subindo e envelope em sino (passagem de tela)."""
    n = int(dur * SR)
    blocos = 24
    out = np.zeros(n)
    base = ruido(n, seed)
    for b in range(blocos):
        i0, i1 = b * n // blocos, (b + 1) * n // blocos
        x = b / (blocos - 1)
        fc = f0 * (f1 / f0) ** x
        seg = passa_faixa(base, fc * 0.6, fc * 1.6)[i0:i1]
        out[i0:i1] = seg
    t = np.linspace(0, 1, n)
    out *= np.sin(np.pi * t) ** 1.6
    return out / (np.abs(out).max() + 1e-9)


def clique(seed=2):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    tom = np.sin(2 * np.pi * 2600 * t) * env(n, 0.0008, 0.012)
    tr = passa_faixa(ruido(n, seed), 2000, 9000) * env(n, 0.0004, 0.004)
    x = tom * 0.7 + tr * 0.5
    return x / np.abs(x).max()


def pop(f0=900, f1=320, dur=0.12):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.025)
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(fase) * env(n, 0.002, 0.035)
    return x / np.abs(x).max()


def tique():
    n = int(0.2 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 1760 * t) * env(n, 0.001, 0.03)
    b = np.zeros(n)
    k = int(0.07 * SR)
    b[k:] = (np.sin(2 * np.pi * 2349 * t[: n - k]) * env(n - k, 0.001, 0.04))
    x = a + b
    return x / np.abs(x).max()


def acorde():
    """Acorde curto de sucesso (Pronto)."""
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for i, f in enumerate([783.99, 1174.66, 1567.98]):       # G5 D6 G6, em arpejo rápido
        k = int(i * 0.05 * SR)
        tt = t[: n - k]
        nota = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2 * f * tt)) * env(n - k, 0.004, 0.45)
        x[k:] += nota
    return x / np.abs(x).max()


def salvar(nome, x, pasta):
    p = Path(pasta) / f'{nome}.wav'
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767 * 0.9).astype(np.int16).tobytes())
    return p


def mapa_p():
    html = (Path(__file__).parent / 'video.html').read_text()
    return json.loads(re.search(r'const MAPA_P = (\[.*?\]);', html).group(1))


def para_novo(o, m):
    for a, b in zip(m, m[1:]):
        if o <= b[0]:
            return a[1] + (b[1] - a[1]) * (o - a[0]) / (b[0] - a[0])
    return m[-1][1] + (o - m[-1][0])


# (tempo na referência, efeito, volume)
EFEITOS = [
    (0.18, 'whoosh_a', 0.22),    # perguntas entrando
    (8.88, 'whoosh_b', 0.30),    # clique em Novo projeto → tela do projeto
    (10.45, 'pop', 0.30),        # primeiro arquivo cai na área
    (15.62, 'clique', 0.5),     # começa a gravar
    (33.8, 'tique', 0.28),       # roteiro copiado
    (34.55, 'whoosh_c', 0.30),   # abre a IA de áudio
    (42.3, 'pop', 0.30),         # narracao.mp3 enviada
    (62.15, 'acorde', 0.30),     # Pronto
    (63.05, 'pop_grave', 0.26),  # salvar enche
]


def main():
    mudo, narr, saida = sys.argv[1:4]
    pasta = Path(tempfile.mkdtemp())
    sons = {
        'whoosh_a': whoosh(0.5, 1, 400, 3000), 'whoosh_b': whoosh(0.36, 2), 'whoosh_c': whoosh(0.45, 3, 300, 2600),
        'pop': pop(), 'pop_grave': pop(600, 220, 0.14), 'clique': clique(), 'tique': tique(), 'acorde': acorde(),
    }
    arqs = {k: salvar(k, v, pasta) for k, v in sons.items()}
    m = mapa_p()
    args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', narr]
    filtros = ['[1:a]aresample=48000,volume=1.0[n]']
    for i, (t, nome, vol) in enumerate(EFEITOS):
        args += ['-i', str(arqs[nome])]
        d = int(max(0, para_novo(t, m)) * 1000)
        filtros.append(f'[{i + 2}:a]aresample=48000,volume={vol},adelay={d}|{d}[e{i}]')
        print(f'{nome:10s} {para_novo(t, m):6.2f}s')
    entradas = '[n]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
    filtros.append(f'{entradas}amix=inputs={len(EFEITOS) + 1}:normalize=0:duration=longest,apad=whole_dur={DURACAO},'
                   f'atrim=0:{DURACAO},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
    args += ['-filter_complex', ';'.join(filtros), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
             '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', str(DURACAO), saida]
    subprocess.run(args, check=True)
    print('pronto:', saida)


if __name__ == '__main__':
    main()
