#!/usr/bin/env python3
"""Tempo real de cada palavra da narração (alinhamento forçado leve, sem modelo de fala).

Uso: python3 alinhar_narracao.py narracao.wav roteiro.txt saida.js

roteiro.txt: uma linha por trecho falado (o texto entre duas pausas, na ordem). Os trechos são achados pelo mesmo
critério de motion-kaykehs/scripts/detectar_pausas.py (silêncio abaixo de -35 dB por pelo menos 0,25 s); o número de
linhas tem que bater com o número de trechos achados.
Dentro de cada trecho: a fronteira entre palavras é estimada pelo peso em sílabas (pontuação conta como pausa curta)
e depois encaixada no vale de energia mais próximo do áudio (±0,12 s), onde uma palavra termina e a outra começa.
Saída: window.NARRACAO_REAL = [{ w, ini, fim }, ...] na ordem do roteiro (lida por motor.js / narracao()).
"""
import json
import re
import subprocess
import sys
import unicodedata
import wave

import numpy as np

LIMIAR_DB, PAUSA_MIN = -35.0, 0.25
HOP = 0.005


def silabas(w):
    m = re.search(r"\|(\d+)", w)
    if m:
        return int(m.group(1))
    s = unicodedata.normalize("NFD", w.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return max(1, len(re.findall(r"[aeiouy]+", s)))


def ler(arq):
    with wave.open(arq) as f:
        sr, n, ch = f.getframerate(), f.getnframes(), f.getnchannels()
        x = np.frombuffer(f.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    return x, sr


def envelope(x, sr):
    win, hop = int(0.02 * sr), int(HOP * sr)
    n = 1 + max(0, (len(x) - win) // hop)
    rms = np.array([np.sqrt(np.mean(x[i * hop:i * hop + win] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(rms + 1e-9)
    k = np.ones(7) / 7                                     # suaviza ~35 ms
    return np.convolve(db, k, mode="same")


def trechos(arq, dur):
    """Mesmo critério de detectar_pausas.py: ffmpeg silencedetect, -35 dB, 0,25 s."""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", arq, "-af",
                          f"silencedetect=noise={LIMIAR_DB}dB:d={PAUSA_MIN}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ss = [float(v) for v in re.findall(r"silence_start: ([\d.]+)", err)]
    se = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", err)]
    out, cur = [], 0.0
    for a, b in zip(ss, se + [dur] * (len(ss) - len(se))):
        if a - cur > 0.05:
            out.append([cur, a])
        cur = b
    if dur - cur > 0.05:
        out.append([cur, dur])
    return out


def trechos_env(db, dur):
    fala = db > LIMIAR_DB
    out, i, n = [], 0, len(fala)
    while i < n:
        if fala[i]:
            j = i
            while j < n and fala[j]:
                j += 1
            out.append([i * HOP, j * HOP])
            i = j
        else:
            i += 1
    # junta trechos separados por pausa menor que PAUSA_MIN
    junt = []
    for a, b in out:
        if junt and a - junt[-1][1] < PAUSA_MIN:
            junt[-1][1] = b
        else:
            junt.append([a, b])
    junt = [s for s in junt if s[1] - s[0] > 0.08]
    if junt:
        junt[-1][1] = min(junt[-1][1], dur)
    return junt


def alinhar(db, a, b, palavras):
    pesos = []
    for w in palavras:
        p = silabas(w) + (0.6 if re.search(r"[,.:;!?]$", w) else 0.0)
        pesos.append(p)
    tot = sum(pesos)
    cum = np.cumsum([0] + pesos)[:-1] / tot
    est = [a + c * (b - a) for c in cum]
    ini = [a]
    for k in range(1, len(palavras)):
        t = est[k]
        lo = max(ini[-1] + 0.075 * silabas(palavras[k - 1]), t - 0.12)   # palavra anterior dura pelo menos ~75 ms por sílaba
        hi = min(b - 0.06, t + 0.12)
        if hi <= lo:
            ini.append(max(t, ini[-1] + 0.075 * silabas(palavras[k - 1])))
            continue
        i0, i1 = int(lo / HOP), int(hi / HOP) + 1
        seg = db[i0:i1]
        # vale mais fundo, com leve preferência pela estimativa
        custo = seg + 6.0 * np.abs(np.arange(i0, i1) * HOP - t) / 0.12
        ini.append(float((i0 + int(np.argmin(custo))) * HOP))
    fim = ini[1:] + [b]
    return [{"w": re.sub(r"\|\d+", "", w), "ini": round(s, 3), "fim": round(e, 3)} for w, s, e in zip(palavras, ini, fim)]


def main():
    wav, rot, saida = sys.argv[1:4]
    x, sr = ler(wav)
    dur = len(x) / sr
    db = envelope(x, sr)
    linhas = [l.strip() for l in open(rot, encoding="utf-8") if l.strip()]
    tr = trechos(wav, dur)
    if len(tr) != len(linhas):
        sys.exit(f"{len(tr)} trechos no áudio e {len(linhas)} linhas no roteiro: {[(round(a, 2), round(b, 2)) for a, b in tr]}")
    res = []
    for (a, b), l in zip(tr, linhas):
        res += alinhar(db, a, b, l.split())
        print(f"{a:6.2f}–{b:6.2f}  {l}")
    print(" ".join(f"{p['w']}@{p['ini']:.2f}" for p in res))
    with open(saida, "w", encoding="utf-8") as f:
        f.write(f"// Gerado por alinhar_narracao.py a partir de {wav.split('/')[-1]} ({dur:.2f} s). Não editar à mão.\n")
        f.write("window.NARRACAO_REAL = " + json.dumps(res, ensure_ascii=False) + ";\n")


if __name__ == "__main__":
    main()
