#!/usr/bin/env python3
"""Mede a diferença média entre quadros consecutivos para achar saltos e trechos congelados.

Uso: python3 checar_saltos.py video.mp4 [--pico 3.0] [--congelado 0.05] [--min-congelado 0.4]

- Salto: um quadro cuja diferença é muito maior que a dos vizinhos (pico isolado), típico de
  estado de saída ≠ estado de entrada numa transição.
- Congelado: trecho de pelo menos --min-congelado segundos com diferença quase zero.
"""
import argparse
import subprocess

import numpy as np


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--pico", type=float, default=2.5, help="quantas vezes acima do maior vizinho imediato")
    ap.add_argument("--congelado", type=float, default=0.05, help="diferença média (0-255) considerada parada")
    ap.add_argument("--min-congelado", type=float, default=0.4, help="segundos")
    ap.add_argument("--largura", type=int, default=270, help="reduz para medir mais rápido")
    a = ap.parse_args()

    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                            "stream=width,height,r_frame_rate", "-of", "csv=p=0", a.video],
                           capture_output=True, text=True).stdout.strip().split(",")
    w0, h0 = int(probe[0]), int(probe[1])
    num, den = probe[2].split("/")
    fps = float(num) / float(den)
    w = a.largura
    h = round(h0 * w / w0 / 2) * 2

    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"scale={w}:{h}", "-f", "rawvideo",
                          "-pix_fmt", "gray", "-"], capture_output=True).stdout
    q = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
    d = np.abs(np.diff(q, axis=0)).mean(axis=(1, 2))  # d[i] = diferença entre quadro i e i+1

    saltos = []
    for i in range(len(d)):
        # pico de UM quadro: maior que os dois vizinhos imediatos (movimento real rápido dura vários quadros)
        viz = np.concatenate([d[max(0, i - 1):i], d[i + 1:i + 2]])
        if len(viz) == 0:
            continue
        base = max(viz.max(), 0.5)
        if d[i] > a.pico * base and d[i] > 2.0:
            saltos.append((i + 1, d[i], base))

    congelados, ini = [], None
    for i, v in enumerate(list(d) + [999]):
        if v < a.congelado:
            ini = i if ini is None else ini
        else:
            if ini is not None and (i - ini) / fps >= a.min_congelado:
                congelados.append((ini, i))
            ini = None

    print(f"{a.video}: {len(q)} quadros, {fps:.2f} fps, diferença média {d.mean():.2f}")
    if saltos:
        print(f"\n{len(saltos)} possível(is) salto(s):")
        for f, v, b in saltos:
            print(f"  quadro {f:5d}  t={f / fps:6.2f}s  diferença {v:6.2f} (vizinhos ~{b:.2f})")
    else:
        print("sem saltos isolados")
    if congelados:
        print(f"\n{len(congelados)} trecho(s) congelado(s):")
        for s, e in congelados:
            print(f"  {s / fps:6.2f}s – {e / fps:6.2f}s  ({(e - s) / fps:.2f}s)")
    else:
        print("sem trechos congelados")


if __name__ == "__main__":
    main()
