#!/usr/bin/env python3
"""Lê a batida de uma música para sincronizar o motion (trocas de cena na batida).

Mostra o andamento (bpm), o intervalo entre batidas, as batidas fortes do compasso
e as paradas (silêncios curtos, ótimos para um clique ou um "drop"). Também sugere
um ponto de início no arquivo que cai numa batida.

Uso: python3 batida.py musica.(wav|mp3|mov|mp4) [--de 0] [--ate 60]
Precisa de librosa (pip install librosa). Vídeos (.mov/.mp4) são lidos via ffmpeg.

Depois, no HTML, use a curva de tempo (warp) de assets/interface-app/base-spotify.html:
âncoras [tempo da animação, k*BP] e window.setTime = t => setTimeSrc(warp(t)).
"""
import argparse
import os
import subprocess
import tempfile

import numpy as np


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("musica")
    ap.add_argument("--de", type=float, default=0)
    ap.add_argument("--ate", type=float, default=None)
    a = ap.parse_args()
    import librosa

    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "m.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.musica, "-vn", "-ac", "1", "-ar", "44100", wav], check=True)
        y, sr = librosa.load(wav, sr=44100)
    hop = 256
    oenv = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    tempo, beats = librosa.beat.beat_track(onset_envelope=oenv, sr=sr, hop_length=hop)
    bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
    fim = a.ate if a.ate else len(y) / sr
    bt = bt[(bt >= a.de) & (bt <= fim)]
    k = np.arange(len(bt))
    per, base = np.polyfit(k, bt, 1)
    print(f"andamento: {60 / per:.1f} bpm  |  uma batida a cada {per:.4f} s  |  {len(bt)} batidas")

    # graves por batida -> batidas fortes (início de compasso)
    S = np.abs(librosa.stft(y, hop_length=hop))
    f = librosa.fft_frequencies(sr=sr)
    grave = S[f < 150].sum(0)
    tg = librosa.frames_to_time(np.arange(len(grave)), sr=sr, hop_length=hop)
    forca = np.array([grave[(tg >= b - .05) & (tg < b + .12)].mean() for b in bt])
    fortes = bt[forca > np.percentile(forca, 70)]
    print("batidas fortes:", " ".join(f"{b:.2f}" for b in fortes[:40]))

    # paradas: trechos de pelo menos 0,3 s com energia muito baixa
    rms = librosa.feature.rms(y=y, hop_length=hop)[0]
    tr = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
    baixo = rms < np.median(rms) * .15
    paradas, ini = [], None
    for t, b in zip(tr, baixo):
        if b and ini is None:
            ini = t
        elif not b and ini is not None:
            if t - ini >= .3 and a.de <= ini <= fim:
                paradas.append((ini, t))
            ini = None
    print("paradas:", ", ".join(f"{p0:.2f}–{p1:.2f}" for p0, p1 in paradas) or "nenhuma")
    if paradas:
        p1 = paradas[0][1]
        volta = bt[bt >= p1 - .05][:1]
        if len(volta):
            print(f"a batida volta em {volta[0]:.3f} s: bom lugar para o momento mais forte do vídeo (ex.: clique -> tela cheia)")
    print(f"sugestão: comece a música numa batida (ex.: {bt[0]:.3f} s) e ponha as trocas de cena em k × {per:.4f} s")


if __name__ == "__main__":
    main()
